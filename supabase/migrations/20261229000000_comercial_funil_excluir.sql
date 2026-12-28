-- =============================================================================
-- Comercial: excluir funil nunca apaga leads. Idempotente.
-- comercial_leads.funil_id é ON DELETE CASCADE: sem esta trava, apagar o funil
-- levaria junto leads, cotações e histórico (inclusive os que o usuário não vê).
-- A tela move os leads para outro funil antes de excluir.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.comercial_funil_impedir_exclusao()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $f$
BEGIN
  IF auth.uid() IS NOT NULL AND public.comercial_nivel(auth.uid()) <> 'admin' THEN
    RAISE EXCEPTION 'Somente o administrador exclui funis' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM comercial_leads WHERE funil_id = OLD.id) THEN
    RAISE EXCEPTION 'O funil ainda tem leads: mova-os para outro funil antes de excluir' USING ERRCODE = '23503';
  END IF;
  RETURN OLD;
END
$f$;
DROP TRIGGER IF EXISTS trg_comercial_funil_impedir_exclusao ON public.comercial_funis;
CREATE TRIGGER trg_comercial_funil_impedir_exclusao BEFORE DELETE ON public.comercial_funis
  FOR EACH ROW EXECUTE FUNCTION public.comercial_funil_impedir_exclusao();
