-- =============================================================================
-- Comercial: lembrete automático ao CLIENTE enquanto a proposta espera resposta,
-- e mensagens de boas-vindas/lembrete no padrão visual dos e-mails. Idempotente.
--
--   * Etapa com acao = 'aguardando' ("Proposta enviada"): pergunta se é para
--     lembrar o cliente, de quantos em quantos dias e por onde.
--   * comercial_lembretes_cliente: 1 linha por lead. Quem envia é a função
--     `uonisign` (acao comercial_lembretes).
--   * Para sozinho: limite de envios, proposta respondida ou vencida, lead saiu
--     da etapa ou foi arquivado, ou 3 falhas seguidas.
--   * Cron 1x por dia útil às 09:00 (Brasília), só se houver lembrete vencendo.
-- =============================================================================

ALTER TABLE public.comercial_etapas DROP CONSTRAINT IF EXISTS comercial_etapas_acao_check;
ALTER TABLE public.comercial_etapas ADD CONSTRAINT comercial_etapas_acao_check
  CHECK (acao IN ('contato', 'reuniao', 'proposta', 'aguardando'));
DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.comercial_etapas WHERE acao = 'aguardando') THEN
    UPDATE public.comercial_etapas SET acao = 'aguardando'
     WHERE tipo = 'aberta' AND acao IS NULL AND lower(trim(nome)) = 'proposta enviada';
  END IF;
END
$mig$;

ALTER TABLE public.comercial_lead_passos DROP CONSTRAINT IF EXISTS comercial_lead_passos_tipo_check;
ALTER TABLE public.comercial_lead_passos ADD CONSTRAINT comercial_lead_passos_tipo_check
  CHECK (tipo IN ('contato', 'reuniao', 'proposta', 'perdido', 'formulario', 'aguardando', 'lembrete_cliente'));

CREATE TABLE IF NOT EXISTS public.comercial_lembretes_cliente (
  lead_id uuid PRIMARY KEY REFERENCES public.comercial_leads(id) ON DELETE CASCADE,
  cada_dias int NOT NULL CHECK (cada_dias BETWEEN 1 AND 60),
  canais text[] NOT NULL CHECK (cardinality(canais) > 0 AND canais <@ ARRAY['email', 'whatsapp']),
  email text,
  telefone text,
  max_envios int NOT NULL DEFAULT 5 CHECK (max_envios BETWEEN 1 AND 20),
  proximo_em date NOT NULL,
  enviados int NOT NULL DEFAULT 0,
  falhas int NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  ultimo_em timestamptz,
  ultimo_erro text,
  encerrado_motivo text,
  criado_por uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT 'email' = ANY (canais) OR email IS NOT NULL),
  CHECK (NOT 'whatsapp' = ANY (canais) OR telefone IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_comercial_lembretes_cliente_proximo ON public.comercial_lembretes_cliente (proximo_em) WHERE ativo;

REVOKE ALL ON public.comercial_lembretes_cliente FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.comercial_lembretes_cliente TO authenticated;
GRANT ALL ON public.comercial_lembretes_cliente TO service_role;
ALTER TABLE public.comercial_lembretes_cliente ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Comercial lembretes cliente - ver" ON public.comercial_lembretes_cliente;
DROP POLICY IF EXISTS "Comercial lembretes cliente - criar" ON public.comercial_lembretes_cliente;
DROP POLICY IF EXISTS "Comercial lembretes cliente - editar" ON public.comercial_lembretes_cliente;
CREATE POLICY "Comercial lembretes cliente - ver" ON public.comercial_lembretes_cliente
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercial_leads l WHERE l.id = lead_id));
CREATE POLICY "Comercial lembretes cliente - criar" ON public.comercial_lembretes_cliente
  FOR INSERT TO authenticated
  WITH CHECK (criado_por = auth.uid() AND EXISTS (SELECT 1 FROM public.comercial_leads l
    WHERE l.id = lead_id AND public.comercial_pode_editar(auth.uid(), l.vendedor_id)));
CREATE POLICY "Comercial lembretes cliente - editar" ON public.comercial_lembretes_cliente
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercial_leads l
    WHERE l.id = lead_id AND public.comercial_pode_editar(auth.uid(), l.vendedor_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.comercial_leads l
    WHERE l.id = lead_id AND public.comercial_pode_editar(auth.uid(), l.vendedor_id)));

-- Saiu da etapa ou foi arquivado: para de lembrar o cliente.
CREATE OR REPLACE FUNCTION public.comercial_lead_encerrar_lembrete()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $f$
BEGIN
  IF (NEW.etapa_id IS DISTINCT FROM OLD.etapa_id
      AND NOT EXISTS (SELECT 1 FROM comercial_etapas WHERE id = NEW.etapa_id AND acao = 'aguardando'))
     OR (NEW.arquivado_em IS NOT NULL AND OLD.arquivado_em IS NULL) THEN
    UPDATE comercial_lembretes_cliente SET ativo = false, encerrado_motivo = 'O lead saiu da etapa', updated_at = now()
     WHERE lead_id = NEW.id AND ativo;
  END IF;
  RETURN NULL;
END
$f$;
DROP TRIGGER IF EXISTS trg_comercial_lead_encerrar_lembrete ON public.comercial_leads;
CREATE TRIGGER trg_comercial_lead_encerrar_lembrete AFTER UPDATE OF etapa_id, arquivado_em ON public.comercial_leads
  FOR EACH ROW EXECUTE FUNCTION public.comercial_lead_encerrar_lembrete();

CREATE OR REPLACE FUNCTION public.comercial_registrar_passo(
  p_lead uuid, p_etapa uuid, p_tipo text, p_dados jsonb DEFAULT '{}'::jsonb,
  p_followup timestamptz DEFAULT NULL, p_reuniao timestamptz DEFAULT NULL,
  p_motivo text DEFAULT NULL, p_evento jsonb DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $f$
DECLARE
  v_de uuid;
  v_evento uuid;
  v_lembretes int[];
BEGIN
  SELECT etapa_id INTO v_de FROM comercial_leads WHERE id = p_lead;
  UPDATE comercial_leads
     SET etapa_id = p_etapa,
         motivo_perda = coalesce(p_motivo, motivo_perda),
         proximo_contato_em = p_followup,
         reuniao_em = coalesce(p_reuniao, reuniao_em)
   WHERE id = p_lead;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Você não pode alterar este lead' USING ERRCODE = '42501';
  END IF;

  IF p_evento IS NOT NULL THEN
    v_lembretes := ARRAY(SELECT jsonb_array_elements_text(coalesce(p_evento -> 'lembretes', '[]'::jsonb))::int);
    SELECT e.id INTO v_evento
      FROM comercial_lead_passos p JOIN eventos e ON e.id = p.evento_id
     WHERE p.lead_id = p_lead AND p.etapa_para = p_etapa AND e.user_id = auth.uid() AND e.data_inicio > now()
     ORDER BY p.created_at DESC LIMIT 1;
    IF v_evento IS NOT NULL THEN
      UPDATE eventos
         SET titulo = p_evento ->> 'titulo', descricao = p_evento ->> 'descricao', local = p_evento ->> 'local',
             data_inicio = (p_evento ->> 'inicio')::timestamptz, data_fim = (p_evento ->> 'fim')::timestamptz,
             lembrete_minutos = v_lembretes
       WHERE id = v_evento;
    ELSE
      v_evento := gen_random_uuid();
      INSERT INTO eventos (id, user_id, titulo, descricao, local, data_inicio, data_fim, tipo, cor, lembrete_minutos)
      VALUES (v_evento, auth.uid(), p_evento ->> 'titulo', p_evento ->> 'descricao', p_evento ->> 'local',
              (p_evento ->> 'inicio')::timestamptz, (p_evento ->> 'fim')::timestamptz,
              coalesce(p_evento ->> 'tipo', 'reuniao'), '#8b5cf6', v_lembretes);
    END IF;
  END IF;

  -- lembrete ao cliente: liga (ou refaz a agenda) ou desliga
  IF p_tipo = 'aguardando' THEN
    IF coalesce((p_dados ->> 'lembrar')::boolean, false) THEN
      INSERT INTO comercial_lembretes_cliente AS lc
        (lead_id, cada_dias, canais, email, telefone, max_envios, proximo_em, criado_por)
      VALUES (p_lead, (p_dados ->> 'cada_dias')::int,
              ARRAY(SELECT jsonb_array_elements_text(p_dados -> 'canais')),
              nullif(p_dados ->> 'email', ''), nullif(p_dados ->> 'telefone', ''), (p_dados ->> 'max_envios')::int,
              (now() AT TIME ZONE 'America/Sao_Paulo')::date + (p_dados ->> 'cada_dias')::int, auth.uid())
      ON CONFLICT (lead_id) DO UPDATE
        SET cada_dias = excluded.cada_dias, canais = excluded.canais, email = excluded.email, telefone = excluded.telefone,
            max_envios = excluded.max_envios, proximo_em = excluded.proximo_em, criado_por = excluded.criado_por,
            ativo = true, enviados = 0, falhas = 0, ultimo_erro = NULL, encerrado_motivo = NULL, updated_at = now();
    ELSE
      UPDATE comercial_lembretes_cliente SET ativo = false, encerrado_motivo = 'Desligado', updated_at = now()
       WHERE lead_id = p_lead AND ativo;
    END IF;
  END IF;

  INSERT INTO comercial_lead_passos (lead_id, etapa_de, etapa_para, tipo, dados, evento_id, user_id)
  VALUES (p_lead, v_de, p_etapa, p_tipo, coalesce(p_dados, '{}'::jsonb), v_evento, auth.uid());
  RETURN v_evento;
END
$f$;

-- Rotina: mesma chamada (endereço e chave) do cron uonisign-processar.
DO $mig$
DECLARE v_cmd text;
BEGIN
  SELECT command INTO v_cmd FROM cron.job WHERE jobname = 'uonisign-processar';
  IF v_cmd IS NULL OR position('"processar"' IN v_cmd) = 0 THEN
    RAISE NOTICE 'cron uonisign-processar não encontrado: lembrete ao cliente não agendado';
    RETURN;
  END IF;
  v_cmd := replace(split_part(v_cmd, 'WHERE EXISTS', 1), '"processar"', '"comercial_lembretes"')
    || 'WHERE EXISTS (SELECT 1 FROM public.comercial_lembretes_cliente WHERE ativo AND proximo_em <= (now() AT TIME ZONE ''America/Sao_Paulo'')::date);';
  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'comercial-lembretes-cliente';
  PERFORM cron.schedule('comercial-lembretes-cliente', '0 12 * * 1-5', v_cmd);
END
$mig$;

-- E-mails (editáveis em Central de Atendimento → Templates). Fonte: docs/comercial/emails.
ALTER TABLE public.email_templates DROP CONSTRAINT IF EXISTS email_templates_tipo_check;
ALTER TABLE public.email_templates ADD CONSTRAINT email_templates_tipo_check CHECK (tipo = ANY (ARRAY[
  'atendimento', 'alerta_performance', 'recuperacao', 'boas_vindas', 'relatorio', 'convite_reuniao',
  'ouvidoria', 'ouvidoria_alerta', 'ouvidoria_finalizado', 'contrato_assinatura',
  'uonisign_convite', 'uonisign_codigo', 'uonisign_lembrete', 'uonisign_concluido', 'uonisign_aviso',
  'uonisign_proposta', 'radar_confirmacao', 'radar_novidades',
  'uonisign_formulario', 'uonisign_lembrete_proposta', 'uonisign_lembrete_contato']));

INSERT INTO public.email_templates (user_id, tipo, categoria, nome, assunto, corpo, ativo)
SELECT c.user_id, 'uonisign_formulario', c.categoria, 'Vangard — Boas-vindas com formulário', $a$Boas-vindas à Vangard! Queremos conhecer melhor a sua associação$a$, $t$<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Boas-vindas - {{empresa}}</title>
</head>
<body style="margin:0;padding:0;background:#f3f5fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5fb;">
<tr><td align="center" style="padding:32px 12px;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid #e6ebf5;border-radius:20px;overflow:hidden;">

  <!-- CABEÇALHO -->
  <tr><td style="background:#0b1220;padding:22px 28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:19px;font-weight:800;color:#ffffff;">🎉 Boas-vindas à Vangard</td>
      <td align="right" style="font-size:12px;color:#cbd5f5;">{{empresa}}</td>
    </tr></table>
  </td></tr>

  <!-- CONTEÚDO -->
  <tr><td style="padding:28px;">

    <span style="display:inline-block;background:#dcfce7;color:#15803d;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">NOVO PARCEIRO</span>

    <p style="margin:18px 0 8px;font-size:18px;font-weight:700;color:#0f172a;">É muito bom ter você com a gente</p>

    <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#475569;">
      Olá, <strong>{{nome}}</strong>.<br><br>
      É um prazer ter <strong>{{associacao}}</strong> como parceira da <strong>{{empresa}}</strong>. A partir de agora, nossa equipe caminha junto com vocês.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#f8fafc;border-radius:16px;">
      <tr><td style="padding:16px 20px;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:6px;">📝 Queremos conhecer vocês melhor</div>
        <div style="font-size:13px;line-height:1.7;color:#475569;">Preparamos um formulário para entender como a associação funciona hoje. Com as suas respostas, conseguimos preparar os próximos passos e um atendimento sob medida.</div>
      </td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
      <tr><td align="center" style="background:#2563eb;border-radius:14px;">
        <a href="{{link}}" style="display:block;padding:16px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;">📝 Preencher formulário</a>
      </td></tr>
    </table>
    <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#94a3b8;word-break:break-all;">
      Se o botão não funcionar, copie e cole no navegador:<br>{{link}}
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#f8fafc;border-radius:16px;">
      <tr><td style="padding:16px 20px;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:6px;">Ficou com alguma dúvida?</div>
        <div style="font-size:13px;line-height:1.7;color:#475569;">Fale com <strong>{{vendedor}}</strong>{{contato}}. Estamos à disposição.</div>
      </td></tr>
    </table>

    <p style="margin:22px 0 0;font-size:14px;color:#0f172a;">Atenciosamente,<br><strong>{{empresa}}</strong></p>
  </td></tr>

  <!-- RODAPÉ -->
  <tr><td style="padding:20px;border-top:1px solid #eef2ff;text-align:center;">
    <table role="presentation" align="center" cellpadding="0" cellspacing="0"><tr>
      <td style="padding:0 12px;"><img src="https://uon1.com.br/assets/uon1-logo-CPDoIAps.png" alt="UON1" height="28" style="height:28px;display:block;border:0;"></td>
      <td style="padding:0 6px;"><div style="width:1px;height:26px;background:#dbe3f3;"></div></td>
      <td style="padding:0 12px;"><img src="https://mnoczwmqgignmylbvpgp.supabase.co/storage/v1/object/public/app-config/marca/vangard-logo-2026.png" alt="Vangard Gestora" height="28" style="height:28px;display:block;border:0;"></td>
    </tr></table>
    <div style="margin-top:12px;font-size:11px;color:#94a3b8;">Mensagem automática da Vangard Gestora · plataforma desenvolvida por <strong>UON1</strong>. Não responda este e-mail.</div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>$t$, true
  FROM public.email_templates c
 WHERE c.tipo = 'uonisign_proposta' AND NOT EXISTS (SELECT 1 FROM public.email_templates x WHERE x.tipo = 'uonisign_formulario')
 LIMIT 1;
INSERT INTO public.email_templates (user_id, tipo, categoria, nome, assunto, corpo, ativo)
SELECT c.user_id, 'uonisign_lembrete_proposta', c.categoria, 'Vangard — Lembrete de proposta', $a$Lembrete: sua proposta {{numero}} está disponível$a$, $t$<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lembrete de proposta - {{empresa}}</title>
</head>
<body style="margin:0;padding:0;background:#f3f5fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5fb;">
<tr><td align="center" style="padding:32px 12px;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid #e6ebf5;border-radius:20px;overflow:hidden;">

  <!-- CABEÇALHO -->
  <tr><td style="background:#0b1220;padding:22px 28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:19px;font-weight:800;color:#ffffff;">⏰ Lembrete de proposta</td>
      <td align="right" style="font-size:12px;color:#cbd5f5;">{{empresa}}</td>
    </tr></table>
  </td></tr>

  <!-- CONTEÚDO -->
  <tr><td style="padding:28px;">

    <span style="display:inline-block;background:#fef3c7;color:#b45309;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">AGUARDANDO SEU ACEITE</span>

    <p style="margin:18px 0 8px;font-size:18px;font-weight:700;color:#0f172a;">Sua proposta continua disponível</p>

    <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#475569;">
      Olá, <strong>{{nome}}</strong>.<br><br>
      Passando para lembrar da proposta abaixo, no valor de <strong>{{valor}}</strong>, que a <strong>{{empresa}}</strong> preparou para você. Abra o link para rever as condições e dar o aceite.
    </p>

    <!-- DADOS DA PROPOSTA -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6ebf5;border-radius:16px;">
      <tr><td style="padding:18px 20px 6px;font-size:15px;font-weight:800;color:#0f172a;">📄 Dados da proposta</td></tr>
      <tr><td style="padding:8px 20px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="62%" valign="top" style="background:#f8fafc;border-radius:12px;padding:12px 14px;">
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Produto</div>
            <div style="font-size:15px;font-weight:700;color:#0f172a;">{{contrato}}</div>
          </td>
          <td width="4%"></td>
          <td width="34%" valign="top" style="background:#f8fafc;border-radius:12px;padding:12px 14px;">
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Número</div>
            <div style="font-size:15px;font-weight:700;color:#2563eb;">{{numero}}</div>
          </td>
        </tr></table>
      </td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#fff7ed;border:1px solid #fdba74;border-radius:16px;">
      <tr><td style="padding:18px 20px;">
        <div style="font-size:13px;font-weight:700;color:#9a3412;">⏳ Validade da proposta</div>
        <div style="margin-top:6px;font-size:24px;font-weight:800;color:#c2410c;">{{prazo}}</div>
        <div style="margin-top:6px;font-size:13px;line-height:1.6;color:#9a3412;">Depois dessa data a proposta expira e será preciso um novo envio.</div>
      </td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
      <tr><td align="center" style="background:#2563eb;border-radius:14px;">
        <a href="{{link}}" style="display:block;padding:16px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;">📄 Ver proposta</a>
      </td></tr>
    </table>
    <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#94a3b8;word-break:break-all;">
      Se o botão não funcionar, copie e cole no navegador:<br>{{link}}
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#f8fafc;border-radius:16px;">
      <tr><td style="padding:16px 20px;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:6px;">Quer conversar antes de decidir?</div>
        <div style="font-size:13px;line-height:1.7;color:#475569;">Fale com <strong>{{vendedor}}</strong>{{contato}}.</div>
      </td></tr>
    </table>

    <p style="margin:22px 0 0;font-size:14px;color:#0f172a;">Atenciosamente,<br><strong>{{empresa}}</strong></p>
  </td></tr>

  <!-- RODAPÉ -->
  <tr><td style="padding:20px;border-top:1px solid #eef2ff;text-align:center;">
    <table role="presentation" align="center" cellpadding="0" cellspacing="0"><tr>
      <td style="padding:0 12px;"><img src="https://uon1.com.br/assets/uon1-logo-CPDoIAps.png" alt="UON1" height="28" style="height:28px;display:block;border:0;"></td>
      <td style="padding:0 6px;"><div style="width:1px;height:26px;background:#dbe3f3;"></div></td>
      <td style="padding:0 12px;"><img src="https://mnoczwmqgignmylbvpgp.supabase.co/storage/v1/object/public/app-config/marca/vangard-logo-2026.png" alt="Vangard Gestora" height="28" style="height:28px;display:block;border:0;"></td>
    </tr></table>
    <div style="margin-top:12px;font-size:11px;color:#94a3b8;">Mensagem automática da Vangard Gestora · plataforma desenvolvida por <strong>UON1</strong>. Não responda este e-mail.</div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>$t$, true
  FROM public.email_templates c
 WHERE c.tipo = 'uonisign_proposta' AND NOT EXISTS (SELECT 1 FROM public.email_templates x WHERE x.tipo = 'uonisign_lembrete_proposta')
 LIMIT 1;
INSERT INTO public.email_templates (user_id, tipo, categoria, nome, assunto, corpo, ativo)
SELECT c.user_id, 'uonisign_lembrete_contato', c.categoria, 'Vangard — Lembrete de proposta (sem link)', $a$Sobre a proposta da Vangard$a$, $t$<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lembrete de proposta - {{empresa}}</title>
</head>
<body style="margin:0;padding:0;background:#f3f5fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5fb;">
<tr><td align="center" style="padding:32px 12px;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid #e6ebf5;border-radius:20px;overflow:hidden;">

  <!-- CABEÇALHO -->
  <tr><td style="background:#0b1220;padding:22px 28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:19px;font-weight:800;color:#ffffff;">⏰ Lembrete de proposta</td>
      <td align="right" style="font-size:12px;color:#cbd5f5;">{{empresa}}</td>
    </tr></table>
  </td></tr>

  <!-- CONTEÚDO -->
  <tr><td style="padding:28px;">

    <span style="display:inline-block;background:#fef3c7;color:#b45309;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">AGUARDANDO SEU RETORNO</span>

    <p style="margin:18px 0 8px;font-size:18px;font-weight:700;color:#0f172a;">Conseguiu avaliar a nossa proposta?</p>

    <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#475569;">
      Olá, <strong>{{nome}}</strong>.<br><br>
      Passando para lembrar da proposta de <strong>{{contrato}}</strong> que a <strong>{{empresa}}</strong> enviou para você. Ficamos à disposição para esclarecer dúvidas ou ajustar o que for preciso.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#f8fafc;border-radius:16px;">
      <tr><td style="padding:16px 20px;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:6px;">Vamos conversar?</div>
        <div style="font-size:13px;line-height:1.7;color:#475569;">Fale com <strong>{{vendedor}}</strong>{{contato}}.</div>
      </td></tr>
    </table>

    <p style="margin:22px 0 0;font-size:14px;color:#0f172a;">Atenciosamente,<br><strong>{{empresa}}</strong></p>
  </td></tr>

  <!-- RODAPÉ -->
  <tr><td style="padding:20px;border-top:1px solid #eef2ff;text-align:center;">
    <table role="presentation" align="center" cellpadding="0" cellspacing="0"><tr>
      <td style="padding:0 12px;"><img src="https://uon1.com.br/assets/uon1-logo-CPDoIAps.png" alt="UON1" height="28" style="height:28px;display:block;border:0;"></td>
      <td style="padding:0 6px;"><div style="width:1px;height:26px;background:#dbe3f3;"></div></td>
      <td style="padding:0 12px;"><img src="https://mnoczwmqgignmylbvpgp.supabase.co/storage/v1/object/public/app-config/marca/vangard-logo-2026.png" alt="Vangard Gestora" height="28" style="height:28px;display:block;border:0;"></td>
    </tr></table>
    <div style="margin-top:12px;font-size:11px;color:#94a3b8;">Mensagem automática da Vangard Gestora · plataforma desenvolvida por <strong>UON1</strong>. Não responda este e-mail.</div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>$t$, true
  FROM public.email_templates c
 WHERE c.tipo = 'uonisign_proposta' AND NOT EXISTS (SELECT 1 FROM public.email_templates x WHERE x.tipo = 'uonisign_lembrete_contato')
 LIMIT 1;

NOTIFY pgrst, 'reload schema';
