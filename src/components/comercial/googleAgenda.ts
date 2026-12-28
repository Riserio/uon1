import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/** Conta Google do próprio usuário com sincronização ligada (null = nenhuma). */
export function useGoogleAgenda(ativo: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["google_agenda_conta", user?.id],
    enabled: ativo && !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("google_calendar_integrations")
        .select("id, google_email")
        .eq("user_id", user!.id)
        .eq("ativo", true)
        .order("connected_at")
        .limit(1);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
}

/** Leva um evento da agenda do sistema para o Google. */
export async function enviarAoGoogle(eventoId: string) {
  const { data, error } = await supabase.functions.invoke("google-calendar-sync", { body: { evento_id: eventoId } });
  if (error) throw error;
  const falhou = (data?.errors as { id: string }[] | undefined)?.some((e) => e.id === eventoId) || (data?.synced ?? 0) === 0;
  if (falhou) throw new Error("O Google não aceitou o evento");
}

/** Abre a autorização do Google. Na volta, a página Agenda sincroniza e sobe o que já foi marcado. */
export async function conectarGoogle() {
  const { data, error } = await supabase.functions.invoke("google-calendar-auth", { body: { action: "authorize" } });
  if (error || !data?.authUrl) throw new Error("Não foi possível abrir a conexão com o Google");
  window.location.href = data.authUrl;
}
