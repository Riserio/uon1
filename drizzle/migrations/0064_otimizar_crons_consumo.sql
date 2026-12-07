-- =============================================================================
-- Otimização de consumo do Lovable Cloud (dez/2026). Idempotente.
--
-- Diagnóstico (07/12/2026): sync-fila-worker e base-api-worker rodavam a cada
-- 5 min, 24h por dia, ~5h de banco ocupado por dia; a base era recarregada por
-- DOIS caminhos (worker do banco às 6h/13h + edge scheduler-base-hinova às
-- 8h/14h) e 4 associações ficavam em loop infinito na fase "veiculos" porque
-- a Hinova responde "Não foram encontrados veículos" e o job nunca virava erro.
--
-- Regras novas (horário de Brasília; dias úteis = segunda a sexta):
--   * Base (cadastro + estudo de base): 1 carga por dia útil, de madrugada
--     (02h–08h), só pelo worker do banco. scheduler-base-hinova sai do cron
--     (a função continua disponível para o botão "forçar").
--   * Cobrança/eventos/MGF: ciclo às 06h (todos) e às 13h (só cobrança);
--     worker da fila só das 06h às 19h em dias úteis.
--   * Edge functions de fila (WhatsApp agendado, backfill, Uon1 Sign, Uon1
--     Trust) só são chamadas quando há trabalho pendente.
--   * Jobs de derivação/enriquecimento rodam depois dos ciclos de importação,
--     não de hora em hora.
-- Jobs do Radar, snapshot diário, templates de WhatsApp, lembretes do Uon1
-- Sign e github-billing não mudam.
-- pg_cron usa UTC: BRT = UTC-3.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Base: Hinova "Não foram encontrados veículos" deixa de causar loop.
--    cursor 0  -> fase 'erro' (base anterior preservada, registrado no log)
--    cursor >0 -> fim da paginação, segue para 'finalizar'
--    outras falhas -> conta em ctx.falhas; na 5ª vira 'erro'
--    O ciclo noturno seguinte reabre jobs em 'erro' (1 tentativa por noite).
-- -----------------------------------------------------------------------------
DO $mig$
DECLARE
  v_def text;
  v_old text := $o$UPDATE public.base_api_jobs SET ultimo_erro = left(coalesce(v_resp.content,'sem conteudo'),300), updated_at=now()$o$;
  v_new text := $n$-- [0064] Hinova responde "Não foram encontrados veículos" quando não há
        -- (mais) veículos: no início = associação sem veículos ativos na API;
        -- depois do início = fim da paginação.
        IF coalesce(v_resp.content,'') ILIKE '%foram encontrados ve%' THEN
          IF v_job.cursor_off > 0 THEN
            UPDATE public.base_api_jobs SET fase='finalizar', updated_at=now()
            WHERE corretora_id=p_corretora_id RETURNING * INTO v_job;
            CONTINUE;
          END IF;
          UPDATE public.base_api_jobs SET fase='erro',
                 ultimo_erro='Hinova não retornou veículos ativos — base anterior preservada', updated_at=now()
          WHERE corretora_id=p_corretora_id;
          INSERT INTO integracao_sync_log (corretora_id, modulo, sucesso, total, mensagem, detalhe)
          VALUES (p_corretora_id,'base',false,0,'Hinova não retornou veículos ativos — base anterior preservada',
                  jsonb_build_object('resposta', left(coalesce(v_resp.content,''),300)));
          RETURN jsonb_build_object('success',false,'fase','erro',
            'message','Hinova não retornou veículos ativos; base anterior preservada.');
        END IF;
        UPDATE public.base_api_jobs SET ultimo_erro = left(coalesce(v_resp.content,'sem conteudo'),300),
               ctx = jsonb_set(coalesce(ctx,'{}'::jsonb), '{falhas}', to_jsonb(coalesce((ctx->>'falhas')::int,0)+1)),
               fase = CASE WHEN coalesce((ctx->>'falhas')::int,0)+1 >= 5 THEN 'erro' ELSE fase END,
               updated_at=now()$n$;
BEGIN
  v_def := pg_get_functiondef('public.processar_base_api(uuid,integer)'::regprocedure);
  IF position('[0064]' IN v_def) > 0 THEN
    RAISE NOTICE 'processar_base_api já corrigida';
  ELSIF position(v_old IN v_def) = 0 THEN
    RAISE EXCEPTION 'processar_base_api mudou: trecho esperado não encontrado';
  ELSE
    EXECUTE replace(v_def, v_old, v_new);
  END IF;
END
$mig$;

-- -----------------------------------------------------------------------------
-- 2) Enfileiramento separado: fila (por módulo) e base (noturna).
--    enfileirar_sync_diario() continua existindo (compatibilidade) mas sai do cron.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enfileirar_sync_modulos(p_modulos text[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_n int;
BEGIN
  INSERT INTO public._sync_queue (corretora_id, modulo, status, tentativas, ultimo_erro, updated_at)
  SELECT h.corretora_id, m.modulo, 'pendente', 0, NULL, now()
  FROM public.hinova_credenciais h
  CROSS JOIN unnest(p_modulos) AS m(modulo)
  WHERE h.usar_api AND h.api_token IS NOT NULL AND length(h.api_token) > 10
    AND ((m.modulo = 'cobranca_recente' AND h.ativo_cobranca)
      OR (m.modulo = 'eventos' AND h.ativo_eventos)
      OR (m.modulo = 'mgf' AND h.ativo_mgf))
  ON CONFLICT (corretora_id, modulo) DO UPDATE
    SET status='pendente', tentativas=0, ultimo_erro=NULL, updated_at=now();
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('success', true, 'modulos', p_modulos, 'enfileirados', v_n);
END;
$f$;

CREATE OR REPLACE FUNCTION public.enfileirar_base_diaria()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_n int;
BEGIN
  -- Só reabre base que não esteja com coleta viva em andamento.
  INSERT INTO public.base_api_jobs (corretora_id, fase, cursor_off, coletados, esperado, ctx, ultimo_erro, iniciado_em, updated_at)
  SELECT h.corretora_id, 'lookups', 0, 0, NULL, '{}'::jsonb, NULL, now(), now()
  FROM public.hinova_credenciais h
  WHERE h.usar_api AND h.api_token IS NOT NULL AND length(h.api_token) > 10
  ON CONFLICT (corretora_id) DO UPDATE
    SET fase='lookups', cursor_off=0, coletados=0, esperado=NULL, ctx='{}'::jsonb,
        ultimo_erro=NULL, iniciado_em=now(), updated_at=now()
  WHERE public.base_api_jobs.fase IN ('concluido','erro')
     OR public.base_api_jobs.updated_at < now() - interval '30 minutes';
  GET DIAGNOSTICS v_n = ROW_COUNT;

  DELETE FROM public.base_api_stg s
  WHERE EXISTS (SELECT 1 FROM public.base_api_jobs j
                WHERE j.corretora_id=s.corretora_id AND j.fase='lookups');

  RETURN jsonb_build_object('success', true, 'base', v_n);
END;
$f$;

-- -----------------------------------------------------------------------------
-- 3) Importação no horário da associação: casa pela HORA (o cron passa a ser
--    de hora em hora). Antes exigia HH:MI exato com o cron a cada 5 min.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE public.importar_api_agendado()
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions' AS $p$
DECLARE agora_brt timestamp := (now() AT TIME ZONE 'America/Sao_Paulo');
BEGIN
  -- Só enfileira na _sync_queue; o worker _processar_fila_sync processa.
  -- Não reabre item concluído há menos de 6h (o ciclo das 6h/13h já cobre).
  INSERT INTO public._sync_queue (corretora_id, modulo, status, tentativas, ultimo_erro, updated_at)
  SELECT hc.corretora_id, m.modulo, 'pendente', 0, NULL, now()
  FROM hinova_credenciais hc
  CROSS JOIN (VALUES ('cobranca_recente'),('eventos'),('mgf')) AS m(modulo)
  WHERE hc.usar_api = true AND hc.api_token IS NOT NULL AND length(hc.api_token) > 10
    AND extract(hour FROM hc.api_hora_agendada) = extract(hour FROM agora_brt)
    AND (hc.dias_agendados IS NULL OR cardinality(hc.dias_agendados) = 0
         OR EXTRACT(dow FROM agora_brt)::int = ANY(hc.dias_agendados))
    AND ((m.modulo = 'cobranca_recente' AND hc.ativo_cobranca) OR
         (m.modulo = 'eventos' AND hc.ativo_eventos) OR
         (m.modulo = 'mgf' AND hc.ativo_mgf))
  ON CONFLICT (corretora_id, modulo) DO UPDATE
    SET status='pendente', tentativas=0, ultimo_erro=NULL, updated_at=now()
  WHERE public._sync_queue.status <> 'pendente'
    AND (public._sync_queue.status = 'erro' OR public._sync_queue.updated_at < now() - interval '6 hours');
END;
$p$;

-- -----------------------------------------------------------------------------
-- 4) Agenda dos jobs (UTC). alter_job preserva o comando (e as chaves) atuais.
-- -----------------------------------------------------------------------------
DO $mig$
DECLARE
  r record;
  v_cmd text;
  v_cond text;
BEGIN
  -- 4a) Só horário (comando igual)
  FOR r IN SELECT * FROM (VALUES
      -- Base: worker a cada minuto só na janela 02:00–07:59 BRT, seg–sex
      ('base-api-worker',                    '* 5-10 * * 1-5'),
      -- Fila cobrança/eventos/MGF: 06:00–18:55 BRT, seg–sex
      ('sync-fila-worker',                   '*/5 9-21 * * 1-5'),
      -- Importação no horário configurado da associação: de hora em hora
      ('importar-tudo-api-diario',           '0 9-21 * * 1-5'),
      -- Rede de segurança (reabre o que ficou >20h sem atualizar): 06:25, 09:25, 12:25, 15:25
      ('reabrir-sync-atrasado',              '25 9,12,15,18 * * 1-5'),
      -- Enriquecimento da cobrança: depois dos ciclos de 06h e 13h (09:30 e 15:30)
      ('enriquecer-cobranca-worker',         '30 12,18 * * 1-5'),
      -- Movimentação da base: 09:10 e 16:10
      ('derivar-movimentacao-base',          '10 12,19 * * 1-5'),
      -- Indicadores complementares (mensais): 1x/dia às 10:40, após eventos/MGF
      ('derivar-indicadores-complementares', '40 13 * * 1-5'),
      -- Agregação do estudo de base: 08:10, depois da carga noturna
      ('agregar-estudo-base-diario',         '10 11 * * 1-5'),
      -- Backfills recorrentes: 1x/dia às 08:00
      ('enqueue-recurrent-backfills',        '0 11 * * 1-5'),
      -- Backfill histórico de cobrança: de hora em hora no horário comercial
      ('backfill-cobranca-historico',        '15 11-21 * * 1-5'),
      -- Schedulers Hinova (filtram a hora internamente): dias úteis
      ('scheduler-cobranca-hinova',          '0 11-21 * * 1-5'),
      ('scheduler-mgf-hinova',               '0 11-21 * * 1-5'),
      ('scheduler-sga-hinova',               '0 11-21 * * 1-5')
    ) AS t(nome, sched)
  LOOP
    PERFORM cron.alter_job(j.jobid, schedule := r.sched) FROM cron.job j WHERE j.jobname = r.nome;
  END LOOP;

  -- 4b) Enfileiramento: manhã = todos os módulos, tarde = só cobrança; base à noite
  PERFORM cron.alter_job(jobid, schedule := '0 9 * * 1-5',
    command := $c$SELECT public.enfileirar_sync_modulos(ARRAY['cobranca_recente','eventos','mgf']);$c$)
  FROM cron.job WHERE jobname = 'enfileirar-sync-manha';
  PERFORM cron.alter_job(jobid, schedule := '0 16 * * 1-5',
    command := $c$SELECT public.enfileirar_sync_modulos(ARRAY['cobranca_recente']);$c$)
  FROM cron.job WHERE jobname = 'enfileirar-sync-tarde';
  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'enfileirar-base-noturna';
  PERFORM cron.schedule('enfileirar-base-noturna', '0 5 * * 1-5', $c$SELECT public.enfileirar_base_diaria();$c$);

  -- 4c) Base duplicada via edge function: sai do cron
  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'scheduler-base-hinova';

  -- 4d) Edge functions chamadas só quando há trabalho pendente
  FOR r IN SELECT * FROM (VALUES
      ('whatsapp-scheduled-sender', '*/5 * * * *',
        $w$EXISTS (SELECT 1 FROM public.whatsapp_scheduled_messages WHERE status = 'pending' AND scheduled_for <= now())$w$),
      ('backfill-worker-every-minute', '*/10 11-21 * * 1-5',
        $w$EXISTS (SELECT 1 FROM public.backfill_jobs WHERE status IN ('pendente','executando'))$w$),
      ('uonisign-processar', '7 * * * *',
        $w$EXISTS (SELECT 1 FROM public.contratos WHERE fluxo_versao = 2 AND status IN ('aguardando_assinatura','parcialmente_assinado','assinado_processando'))$w$),
      ('uon1-trust-processar', '37 11-21 * * 1-5',
        $w$EXISTS (SELECT 1 FROM public.trust_versoes WHERE carimbo_status IN ('pendente','erro','nao_configurado') AND carimbo_tentativas < 10)$w$)
    ) AS t(nome, sched, cond)
  LOOP
    SELECT command INTO v_cmd FROM cron.job WHERE jobname = r.nome;
    CONTINUE WHEN v_cmd IS NULL;
    IF position('WHERE EXISTS' IN v_cmd) = 0 THEN
      v_cmd := regexp_replace(v_cmd, ';\s*$', '') || E'\n  WHERE ' || r.cond || ';';
    END IF;
    PERFORM cron.alter_job(j.jobid, schedule := r.sched, command := v_cmd) FROM cron.job j WHERE j.jobname = r.nome;
  END LOOP;
END
$mig$;
