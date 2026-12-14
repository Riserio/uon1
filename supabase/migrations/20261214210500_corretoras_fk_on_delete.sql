-- Permite excluir associações (corretoras) que já têm registros vinculados.
-- Antes: 13 FKs sem ON DELETE (NO ACTION) bloqueavam a exclusão.
-- Históricos de importação e rate limit da ouvidoria: apagados junto (CASCADE).
-- Cadastros (contratos, funcionários, NFs, vistorias etc.): preservados, só desvinculados (SET NULL).

DO $$
DECLARE
  r record;
  c record;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('sga_importacoes',        'CASCADE'),
      ('mgf_importacoes',        'CASCADE'),
      ('cobranca_importacoes',   'CASCADE'),
      ('estudo_base_importacoes','CASCADE'),
      ('cadastro_importacoes',   'CASCADE'),
      ('ouvidoria_rate_limit',   'CASCADE'),
      ('contratos',              'SET NULL'),
      ('funcionarios',           'SET NULL'),
      ('notas_fiscais',          'SET NULL'),
      ('vistorias',              'SET NULL'),
      ('whatsapp_contacts',      'SET NULL'),
      ('centros_custo',          'SET NULL'),
      ('categorias_financeiras', 'SET NULL')
    ) AS t(tbl, acao)
  LOOP
    IF to_regclass('public.' || r.tbl) IS NULL THEN
      CONTINUE;
    END IF;

    -- remove qualquer FK existente de corretora_id -> corretoras
    FOR c IN
      SELECT con.conname
      FROM pg_constraint con
      JOIN pg_attribute att
        ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
      WHERE con.contype = 'f'
        AND con.conrelid = ('public.' || r.tbl)::regclass
        AND con.confrelid = 'public.corretoras'::regclass
        AND att.attname = 'corretora_id'
    LOOP
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', r.tbl, c.conname);
    END LOOP;

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (corretora_id) REFERENCES public.corretoras(id) ON DELETE %s',
      r.tbl, r.tbl || '_corretora_id_fkey', r.acao
    );
  END LOOP;
END $$;
