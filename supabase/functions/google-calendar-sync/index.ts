import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

// O projeto não gera tipos do banco para as edge functions.
// deno-lint-ignore no-explicit-any
type Db = any;
// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function refreshAccessToken(
  supabase: Db,
  integration: Row,
  clientId: string,
  clientSecret: string
): Promise<string | null> {
  const expiresAt = new Date(integration.token_expires_at as string);
  let accessToken = integration.access_token as string;

  if (expiresAt <= new Date()) {
    const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: integration.refresh_token as string,
        grant_type: 'refresh_token',
      }),
    });

    if (!refreshResponse.ok) {
      console.error('Token refresh failed for integration', integration.id);
      return null;
    }

    const tokens = await refreshResponse.json();
    accessToken = tokens.access_token;
    const newExpiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

    await supabase
      .from('google_calendar_integrations')
      .update({ access_token: accessToken, token_expires_at: newExpiresAt })
      .eq('id', integration.id);
  }

  return accessToken;
}

async function syncSingleAccount(
  supabase: Db,
  integration: Row,
  userId: string,
  accessToken: string
) {
  let importedCount = 0;
  let updatedCount = 0;
  let syncedCount = 0;
  const errors: Array<{ id: string; error: string }> = [];

  // IMPORT from Google Calendar
  const now = new Date();
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const oneMonthAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const googleCalendarResponse = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
    `timeMin=${oneMonthAgo.toISOString()}&` +
    `timeMax=${oneMonthAhead.toISOString()}&` +
    `singleEvents=true&orderBy=startTime`,
    { headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
  );

  if (googleCalendarResponse.ok) {
    const googleEvents = await googleCalendarResponse.json();
    for (const googleEvent of googleEvents.items || []) {
      try {
        if (!googleEvent.start?.dateTime || !googleEvent.end?.dateTime) continue;

        const { data: existingEvent } = await supabase
          .from('eventos')
          .select('*')
          .eq('google_event_id', googleEvent.id)
          .eq('user_id', userId)
          .single();

        const eventData = {
          user_id: userId,
          titulo: googleEvent.summary || 'Sem título',
          descricao: googleEvent.description || null,
          local: googleEvent.location || googleEvent.hangoutLink || null,
          data_inicio: googleEvent.start.dateTime,
          data_fim: googleEvent.end.dateTime,
          google_event_id: googleEvent.id,
          tipo: googleEvent.conferenceData?.conferenceSolution?.name ? 'reuniao' : 'outro',
          cor: '#3b82f6',
          lembrete_minutos: googleEvent.reminders?.overrides?.map((r: { minutes: number }) => r.minutes) || [15, 30],
        };

        if (existingEvent) {
          await supabase.from('eventos').update(eventData).eq('id', existingEvent.id);
          updatedCount++;
        } else {
          await supabase.from('eventos').insert([eventData]);
          importedCount++;
        }
      } catch (error) {
        console.error(`Error importing event:`, error);
      }
    }
  }

  // EXPORT to Google Calendar
  const { data: eventos } = await supabase
    .from('eventos')
    .select('*')
    .eq('user_id', userId);

  for (const evento of eventos || []) {
    try {
      const googleEvent = {
        summary: evento.titulo,
        description: evento.descricao || '',
        location: evento.local || '',
        start: { dateTime: evento.data_inicio, timeZone: 'America/Sao_Paulo' },
        end: { dateTime: evento.data_fim, timeZone: 'America/Sao_Paulo' },
        reminders: {
          useDefault: false,
          overrides: (evento.lembrete_minutos || []).map((minutes: number) => ({ method: 'popup', minutes })),
        },
      };

      let response;
      if (evento.google_event_id) {
        response = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events/${evento.google_event_id}`,
          { method: 'PUT', headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(googleEvent) }
        );
      } else {
        response = await fetch(
          'https://www.googleapis.com/calendar/v3/calendars/primary/events',
          { method: 'POST', headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(googleEvent) }
        );
      }

      if (response.ok) {
        const googleEventData = await response.json();
        await supabase.from('eventos').update({ google_event_id: googleEventData.id }).eq('id', evento.id);
        syncedCount++;
      } else {
        errors.push({ id: evento.id, error: await response.text() });
      }
    } catch (error) {
      errors.push({ id: evento.id, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  await supabase
    .from('google_calendar_integrations')
    .update({ last_sync_at: new Date().toISOString() })
    .eq('id', integration.id);

  return { imported: importedCount, updated: updatedCount, synced: syncedCount, errors };
}

/**
 * Leva UM evento do sistema para o Google (criar ou atualizar), sem importar nada:
 * a sincronização completa importa antes de exportar e desfaria uma remarcação.
 */
async function exportarEvento(supabase: Db, evento: Row, accessToken: string): Promise<{ ok: boolean; erro?: string }> {
  const base = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
  const response = await fetch(evento.google_event_id ? `${base}/${evento.google_event_id}` : base, {
    method: evento.google_event_id ? 'PATCH' : 'POST',
    headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      summary: evento.titulo,
      description: evento.descricao || '',
      location: evento.local || '',
      start: { dateTime: evento.data_inicio, timeZone: 'America/Sao_Paulo' },
      end: { dateTime: evento.data_fim, timeZone: 'America/Sao_Paulo' },
      reminders: {
        useDefault: false,
        overrides: ((evento.lembrete_minutos as number[] | null) || []).map((minutes) => ({ method: 'popup', minutes })),
      },
    }),
  });
  if (!response.ok) return { ok: false, erro: await response.text() };
  const criado = await response.json();
  if (!evento.google_event_id) await supabase.from('eventos').update({ google_event_id: criado.id }).eq('id', evento.id);
  return { ok: true };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GOOGLE_CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID');
    const GOOGLE_CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ code: 401, message: 'Missing authorization header' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid user' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get all active integrations for this user
    const { data: integrations, error: integrationError } = await supabase
      .from('google_calendar_integrations')
      .select('*')
      .eq('user_id', user.id)
      .eq('ativo', true);

    if (integrationError || !integrations || integrations.length === 0) {
      return new Response(JSON.stringify({ error: 'No active Google Calendar connections' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // { evento_id }: exporta só esse evento (Comercial). Sem corpo: sincronização completa.
    const corpo = await req.json().catch(() => null);
    if (corpo?.evento_id) {
      const { data: evento } = await supabase.from('eventos').select('*').eq('id', corpo.evento_id).eq('user_id', user.id).maybeSingle();
      if (!evento) {
        return new Response(JSON.stringify({ error: 'Evento não encontrado' }), {
          status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      // Vale a primeira conta que aceitar (um evento já enviado só existe em uma delas).
      let erro = 'Token refresh failed';
      let ok = false;
      for (const integration of integrations) {
        const accessToken = await refreshAccessToken(supabase, integration, GOOGLE_CLIENT_ID!, GOOGLE_CLIENT_SECRET!);
        if (!accessToken) continue;
        const r = await exportarEvento(supabase, evento, accessToken);
        if (r.ok) { ok = true; break; }
        erro = r.erro ?? erro;
      }
      return new Response(JSON.stringify({ success: ok, synced: ok ? 1 : 0, errors: ok ? undefined : [{ id: evento.id, error: erro }] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let totalImported = 0;
    let totalUpdated = 0;
    let totalSynced = 0;
    const allErrors: Array<{ account: string; id: string; error: string }> = [];

    for (const integration of integrations) {
      const accessToken = await refreshAccessToken(supabase, integration, GOOGLE_CLIENT_ID!, GOOGLE_CLIENT_SECRET!);
      if (!accessToken) {
        allErrors.push({ account: integration.google_email || 'unknown', id: integration.id, error: 'Token refresh failed' });
        continue;
      }

      const result = await syncSingleAccount(supabase, integration, user.id, accessToken);
      totalImported += result.imported;
      totalUpdated += result.updated;
      totalSynced += result.synced;
      result.errors.forEach(e => allErrors.push({ account: integration.google_email || 'unknown', ...e }));
    }

    return new Response(JSON.stringify({
      success: true,
      imported: totalImported,
      updated: totalUpdated,
      synced: totalSynced,
      accounts_synced: integrations.length,
      errors: allErrors.length > 0 ? allErrors : undefined,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in google-calendar-sync:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
