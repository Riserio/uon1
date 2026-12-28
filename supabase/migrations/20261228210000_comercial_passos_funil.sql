-- =============================================================================
-- Comercial: cada mudança de coluna do funil vira um passo guiado. Idempotente.
--
--   * comercial_etapas.acao: o que a tela pergunta ao mover um lead para a etapa
--       contato  -> com quem falou, se foi positivo, follow-up
--       reuniao  -> dia/hora, lembretes, agenda (e Google Agenda)
--       proposta -> gerar a proposta agora ou lembrar todo dia
--     Etapas de ganho/perda usam o tipo (parabéns / motivo do cancelamento).
--   * comercial_lead_passos: as respostas (consultáveis no lead e em relatórios).
--   * comercial_funis.formulario_id: formulário sugerido ao fechar o negócio.
--   * comercial_registrar_passo: move + responde + cria o evento numa transação,
--     com as permissões de quem chama (RLS).
--   * proposta enviada -> o lead sai sozinho da etapa "proposta" para a seguinte.
--   * comercial_lembretes_diarios: 1x por dia útil, 08:00 (Brasília). Frequência:
--     o lembrete é diário por definição e a rotina é um único SQL, sem edge function.
-- =============================================================================

ALTER TABLE public.comercial_etapas ADD COLUMN IF NOT EXISTS acao text;
ALTER TABLE public.comercial_etapas DROP CONSTRAINT IF EXISTS comercial_etapas_acao_check;
ALTER TABLE public.comercial_etapas ADD CONSTRAINT comercial_etapas_acao_check
  CHECK (acao IN ('contato', 'reuniao', 'proposta'));

-- Etapas que já existem com os nomes padrão. Só na primeira aplicação: depois
-- vale o que o gestor configurar.
DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.comercial_etapas WHERE acao IS NOT NULL) THEN
    UPDATE public.comercial_etapas SET acao = CASE lower(trim(nome))
        WHEN 'contato feito' THEN 'contato'
        WHEN 'primeiro contato' THEN 'contato'
        WHEN 'reunião agendada' THEN 'reuniao'
        WHEN 'pendente enviar proposta' THEN 'proposta' END
     WHERE tipo = 'aberta' AND lower(trim(nome)) IN ('contato feito', 'primeiro contato', 'reunião agendada', 'pendente enviar proposta');
  END IF;
END
$mig$;

-- Formulário padrão enviado ao cliente quando o lead fecha.
DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'comercial_funis' AND column_name = 'formulario_id') THEN
    ALTER TABLE public.comercial_funis ADD COLUMN formulario_id uuid REFERENCES public.formularios(id) ON DELETE SET NULL;
    UPDATE public.comercial_funis
       SET formulario_id = (SELECT id FROM public.formularios WHERE slug = 'formulario-de-contratacao-vangard');
  END IF;
END
$mig$;

ALTER TABLE public.comercial_leads
  ADD COLUMN IF NOT EXISTS proximo_contato_em timestamptz,
  ADD COLUMN IF NOT EXISTS reuniao_em timestamptz;

CREATE TABLE IF NOT EXISTS public.comercial_lead_passos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.comercial_leads(id) ON DELETE CASCADE,
  etapa_de uuid REFERENCES public.comercial_etapas(id) ON DELETE SET NULL,
  etapa_para uuid REFERENCES public.comercial_etapas(id) ON DELETE SET NULL,
  tipo text NOT NULL CHECK (tipo IN ('contato', 'reuniao', 'proposta', 'perdido', 'formulario')),
  dados jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (length(dados::text) <= 8000),
  evento_id uuid REFERENCES public.eventos(id) ON DELETE SET NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_comercial_lead_passos_lead ON public.comercial_lead_passos (lead_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comercial_lead_passos_evento ON public.comercial_lead_passos (evento_id) WHERE evento_id IS NOT NULL;

REVOKE ALL ON public.comercial_lead_passos FROM anon, authenticated;
GRANT SELECT, INSERT ON public.comercial_lead_passos TO authenticated;
GRANT ALL ON public.comercial_lead_passos TO service_role;
ALTER TABLE public.comercial_lead_passos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Comercial passos - ver" ON public.comercial_lead_passos;
DROP POLICY IF EXISTS "Comercial passos - criar" ON public.comercial_lead_passos;
-- segue a visibilidade do lead (o subselect passa pelo RLS de leads)
CREATE POLICY "Comercial passos - ver" ON public.comercial_lead_passos
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercial_leads l WHERE l.id = lead_id));
CREATE POLICY "Comercial passos - criar" ON public.comercial_lead_passos
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.comercial_leads l
     WHERE l.id = lead_id AND public.comercial_pode_editar(auth.uid(), l.vendedor_id)));

-- Mudou de etapa sem informar novo follow-up: o antigo não vale mais.
CREATE OR REPLACE FUNCTION public.comercial_lead_limpar_followup()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $f$
BEGIN
  IF NEW.etapa_id IS DISTINCT FROM OLD.etapa_id
     AND NEW.proximo_contato_em IS NOT DISTINCT FROM OLD.proximo_contato_em THEN
    NEW.proximo_contato_em := NULL;
  END IF;
  RETURN NEW;
END
$f$;
DROP TRIGGER IF EXISTS trg_comercial_lead_limpar_followup ON public.comercial_leads;
CREATE TRIGGER trg_comercial_lead_limpar_followup BEFORE UPDATE OF etapa_id ON public.comercial_leads
  FOR EACH ROW EXECUTE FUNCTION public.comercial_lead_limpar_followup();

-- Move o lead e grava as respostas. SECURITY INVOKER: valem as permissões do usuário.
-- p_evento (opcional): {titulo, descricao, local, inicio, fim, tipo, lembretes: [min]}
-- Remarcar na mesma etapa atualiza o evento futuro que o próprio usuário criou.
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

  INSERT INTO comercial_lead_passos (lead_id, etapa_de, etapa_para, tipo, dados, evento_id, user_id)
  VALUES (p_lead, v_de, p_etapa, p_tipo, coalesce(p_dados, '{}'::jsonb), v_evento, auth.uid());
  RETURN v_evento;
END
$f$;
REVOKE ALL ON FUNCTION public.comercial_registrar_passo(uuid, uuid, text, jsonb, timestamptz, timestamptz, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.comercial_registrar_passo(uuid, uuid, text, jsonb, timestamptz, timestamptz, text, jsonb) TO authenticated;

-- Proposta enviada: o lead sai de "Pendente enviar proposta" para a próxima
-- etapa em andamento. O reenvio (sem mudança de status) vem do servidor.
CREATE OR REPLACE FUNCTION public.comercial_proposta_enviada_avanca()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $f$
BEGIN
  IF NEW.status <> 'enviada' THEN RETURN NULL; END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'enviada' AND auth.uid() IS NOT NULL THEN RETURN NULL; END IF;
  UPDATE comercial_leads l SET etapa_id = prox.id
    FROM comercial_etapas atual
    CROSS JOIN LATERAL (
      SELECT p.id FROM comercial_etapas p
       WHERE p.funil_id = atual.funil_id AND p.ordem > atual.ordem AND p.tipo = 'aberta'
       ORDER BY p.ordem LIMIT 1) prox
   WHERE l.id = NEW.lead_id AND atual.id = l.etapa_id AND atual.acao = 'proposta';
  RETURN NULL;
END
$f$;
DROP TRIGGER IF EXISTS trg_comercial_proposta_enviada_avanca ON public.comercial_cotacoes;
CREATE TRIGGER trg_comercial_proposta_enviada_avanca AFTER INSERT OR UPDATE OF status ON public.comercial_cotacoes
  FOR EACH ROW EXECUTE FUNCTION public.comercial_proposta_enviada_avanca();

-- Lembretes do dia no sino do Comercial. Vai para o vendedor; sem usuário
-- vinculado, para o gerente; sem gerente, para quem registrou o último passo.
CREATE OR REPLACE FUNCTION public.comercial_lembretes_diarios()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $f$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  -- sexta também avisa das reuniões do fim de semana
  v_ate date := v_hoje + CASE WHEN extract(isodow FROM v_hoje) = 5 THEN 2 ELSE 0 END;
  v_n integer;
BEGIN
  -- não acumula: o lembrete não lido de ontem dá lugar ao de hoje
  DELETE FROM comercial_notificacoes WHERE tipo LIKE 'lembrete\_%' AND lida_em IS NULL;

  WITH base AS (
    SELECT l.id, l.nome, l.associacao, e.acao, l.etapa_alterada_em,
           l.proximo_contato_em AT TIME ZONE 'America/Sao_Paulo' AS contato,
           l.reuniao_em AT TIME ZONE 'America/Sao_Paulo' AS reuniao,
           coalesce(public.comercial_dono(l.vendedor_id), l.gerente_id,
             (SELECT p.user_id FROM comercial_lead_passos p WHERE p.lead_id = l.id ORDER BY p.created_at DESC LIMIT 1)) AS para
      FROM comercial_leads l JOIN comercial_etapas e ON e.id = l.etapa_id
     WHERE l.arquivado_em IS NULL AND e.tipo = 'aberta'
       AND (e.acao = 'proposta' OR l.proximo_contato_em IS NOT NULL OR (e.acao = 'reuniao' AND l.reuniao_em IS NOT NULL))
  )
  INSERT INTO comercial_notificacoes (user_id, tipo, entidade, entidade_id, titulo, texto)
  SELECT b.para, x.tipo, 'lead', b.id, x.titulo, b.associacao
    FROM base b CROSS JOIN LATERAL (
      SELECT 'lembrete_proposta' AS tipo, 'Proposta a enviar: ' || b.nome
             || CASE WHEN v_hoje > (b.etapa_alterada_em AT TIME ZONE 'America/Sao_Paulo')::date
                     THEN ' (há ' || v_hoje - (b.etapa_alterada_em AT TIME ZONE 'America/Sao_Paulo')::date || 'd)' ELSE '' END AS titulo
       WHERE b.acao = 'proposta'
      UNION ALL
      SELECT 'lembrete_followup', CASE WHEN b.contato::date < v_hoje THEN 'Follow-up atrasado: ' ELSE 'Follow-up hoje às ' || to_char(b.contato, 'HH24:MI') || ': ' END || b.nome
       WHERE b.contato::date <= v_hoje
      UNION ALL
      SELECT 'lembrete_reuniao', 'Reunião ' || CASE WHEN b.reuniao::date = v_hoje THEN 'hoje' ELSE to_char(b.reuniao, 'DD/MM') END
             || ' às ' || to_char(b.reuniao, 'HH24:MI') || ': ' || b.nome
       WHERE b.acao = 'reuniao' AND b.reuniao::date BETWEEN v_hoje AND v_ate
    ) x
   WHERE b.para IS NOT NULL;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$f$;
REVOKE ALL ON FUNCTION public.comercial_lembretes_diarios() FROM PUBLIC, anon, authenticated;

DO $mig$
BEGIN
  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'comercial-lembretes-diarios';
  -- 08:00 de Brasília = 11:00 UTC, segunda a sexta
  PERFORM cron.schedule('comercial-lembretes-diarios', '0 11 * * 1-5', 'SELECT public.comercial_lembretes_diarios();');
END
$mig$;

NOTIFY pgrst, 'reload schema';
