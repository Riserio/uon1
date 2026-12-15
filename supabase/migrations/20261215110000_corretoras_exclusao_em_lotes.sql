-- Exclusão de associações (corretoras) em segundo plano.
-- O DELETE direto pela tela apaga em cascata toda a base de BI da associação
-- e estoura o statement_timeout do PostgREST (~8s) ("canceling statement due
-- to statement timeout"). Agora a tela só pede a exclusão
-- (solicitar_exclusao_corretora) e um job pg_cron de uso único apaga os dados
-- em lotes, das tabelas mais profundas para as mais rasas, ~40s por minuto, e
-- por fim a própria associação. O job se desagenda quando a fila esvazia
-- (não fica rodando à toa — política de consumo de crons).

SET statement_timeout = 0;

-- 1) Índices nas FKs que apontam (direta ou indiretamente, via CASCADE) para
--    corretoras: sem eles cada linha apagada faz varredura completa nas filhas.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    WITH RECURSIVE arvore AS (
      SELECT con.conrelid AS tabela, con.conkey[1] AS col, con.confdeltype AS acao,
             1 AS nivel, ARRAY[con.conrelid] AS caminho
      FROM pg_constraint con
      WHERE con.contype = 'f'
        AND con.confrelid = 'public.corretoras'::regclass
        AND array_length(con.conkey, 1) = 1
      UNION ALL
      SELECT con.conrelid, con.conkey[1], con.confdeltype, ar.nivel + 1, ar.caminho || con.conrelid
      FROM arvore ar
      JOIN pg_constraint con
        ON con.contype = 'f' AND con.confrelid = ar.tabela AND array_length(con.conkey, 1) = 1
      WHERE ar.acao = 'c' AND ar.nivel < 6 AND NOT con.conrelid = ANY (ar.caminho)
    )
    SELECT DISTINCT ar.tabela, cl.relname, a.attname
    FROM arvore ar
    JOIN pg_class cl ON cl.oid = ar.tabela
    JOIN pg_attribute a ON a.attrelid = ar.tabela AND a.attnum = ar.col
    WHERE cl.relkind = 'r'
      AND NOT EXISTS (
        SELECT 1 FROM pg_index i WHERE i.indrelid = ar.tabela AND i.indkey[0] = ar.col
      )
  LOOP
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %s (%I)',
                   left('idx_' || r.relname || '_' || r.attname || '_fk', 63),
                   r.tabela::regclass, r.attname);
  END LOOP;
END $$;

-- 2) Fila de exclusões
CREATE TABLE IF NOT EXISTS public.corretoras_exclusao_fila (
  corretora_id uuid PRIMARY KEY,
  nome text,
  solicitado_por uuid,
  solicitado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz,
  linhas_apagadas bigint NOT NULL DEFAULT 0,
  erro text
);

ALTER TABLE public.corretoras_exclusao_fila ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Gestores veem fila de exclusao" ON public.corretoras_exclusao_fila;
CREATE POLICY "Gestores veem fila de exclusao"
ON public.corretoras_exclusao_fila
FOR SELECT
TO authenticated
USING (
  solicitado_por = auth.uid()
  OR has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'superintendente'::app_role)
  OR has_role(auth.uid(), 'administrativo'::app_role)
);

-- 3) Worker (só pg_cron chama)
CREATE OR REPLACE FUNCTION public.excluir_corretoras_worker()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
SET statement_timeout TO '55s'
AS $function$
DECLARE
  v_inicio timestamptz := clock_timestamp();
  v_fila record;
  n record;
  v_qtd bigint;
  v_total bigint := 0;
  v_terminou boolean := true;
BEGIN
  SELECT * INTO v_fila
  FROM corretoras_exclusao_fila
  WHERE erro IS NULL
  ORDER BY solicitado_em
  LIMIT 1;

  IF NOT FOUND THEN
    BEGIN
      PERFORM cron.unschedule('excluir-corretoras');
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    RETURN jsonb_build_object('done', true);
  END IF;

  BEGIN
    -- Apaga das tabelas mais profundas para as mais rasas, em lotes de 5000,
    -- para que cada DELETE dispare cascatas pequenas.
    FOR n IN
      WITH RECURSIVE arvore AS (
        SELECT con.conrelid AS tabela,
               format('%I = %L::uuid', a.attname, v_fila.corretora_id) AS pred,
               1 AS nivel, ARRAY[con.conrelid] AS caminho
        FROM pg_constraint con
        JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = con.conkey[1]
        WHERE con.contype = 'f'
          AND con.confrelid = 'public.corretoras'::regclass
          AND con.confdeltype = 'c'
          AND array_length(con.conkey, 1) = 1
        UNION ALL
        SELECT con.conrelid,
               format('%I IN (SELECT %I FROM %s WHERE %s)', a.attname, pa.attname, ar.tabela::regclass, ar.pred),
               ar.nivel + 1, ar.caminho || con.conrelid
        FROM arvore ar
        JOIN pg_constraint con
          ON con.contype = 'f' AND con.confrelid = ar.tabela
         AND con.confdeltype = 'c' AND array_length(con.conkey, 1) = 1
        JOIN pg_attribute a  ON a.attrelid = con.conrelid AND a.attnum = con.conkey[1]
        JOIN pg_attribute pa ON pa.attrelid = con.confrelid AND pa.attnum = con.confkey[1]
        WHERE ar.nivel < 6
          AND NOT con.conrelid = ANY (ar.caminho)
          AND con.conrelid <> 'public.corretoras'::regclass
      )
      SELECT arvore.tabela, arvore.pred, arvore.nivel
      FROM arvore
      JOIN pg_class cl ON cl.oid = arvore.tabela AND cl.relkind = 'r'
      ORDER BY arvore.nivel DESC
    LOOP
      LOOP
        EXIT WHEN clock_timestamp() - v_inicio > interval '40 seconds';
        EXECUTE format('DELETE FROM %1$s WHERE ctid IN (SELECT ctid FROM %1$s WHERE %2$s LIMIT 5000)',
                       n.tabela::regclass, n.pred);
        GET DIAGNOSTICS v_qtd = ROW_COUNT;
        v_total := v_total + v_qtd;
        EXIT WHEN v_qtd < 5000;
      END LOOP;

      IF clock_timestamp() - v_inicio > interval '40 seconds' THEN
        v_terminou := false;
        EXIT;
      END IF;
    END LOOP;

    IF v_terminou THEN
      DELETE FROM corretoras WHERE id = v_fila.corretora_id;
      DELETE FROM corretoras_exclusao_fila WHERE corretora_id = v_fila.corretora_id;
    ELSE
      UPDATE corretoras_exclusao_fila
      SET linhas_apagadas = linhas_apagadas + v_total, atualizado_em = now()
      WHERE corretora_id = v_fila.corretora_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    UPDATE corretoras_exclusao_fila
    SET erro = SQLERRM, atualizado_em = now()
    WHERE corretora_id = v_fila.corretora_id;
  END;

  RETURN jsonb_build_object('corretora_id', v_fila.corretora_id, 'apagadas', v_total, 'concluida', v_terminou);
END;
$function$;

REVOKE ALL ON FUNCTION public.excluir_corretoras_worker() FROM PUBLIC, anon, authenticated;

-- 4) Pedido de exclusão (chamado pela tela)
CREATE OR REPLACE FUNCTION public.solicitar_exclusao_corretora(p_corretora_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $function$
DECLARE
  v_nome text;
  v_created_by uuid;
BEGIN
  SELECT nome, created_by INTO v_nome, v_created_by
  FROM corretoras WHERE id = p_corretora_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Associação não encontrada.';
  END IF;

  -- mesma regra da policy "Admins and owners can delete corretoras"
  IF NOT (
    v_created_by = auth.uid()
    OR has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'superintendente'::app_role)
    OR has_role(auth.uid(), 'administrativo'::app_role)
  ) THEN
    RAISE EXCEPTION 'Você não tem permissão para excluir esta associação.';
  END IF;

  INSERT INTO corretoras_exclusao_fila (corretora_id, nome, solicitado_por)
  VALUES (p_corretora_id, v_nome, auth.uid())
  ON CONFLICT (corretora_id) DO UPDATE
    SET erro = NULL, solicitado_em = now(), solicitado_por = EXCLUDED.solicitado_por;

  -- job de uso único: roda a cada minuto só enquanto houver fila
  PERFORM cron.schedule('excluir-corretoras', '* * * * *', 'SELECT public.excluir_corretoras_worker();');

  RETURN jsonb_build_object('ok', true);
END;
$function$;

REVOKE ALL ON FUNCTION public.solicitar_exclusao_corretora(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.solicitar_exclusao_corretora(uuid) TO authenticated;
