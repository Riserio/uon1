import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { BellOff, BellRing, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { uonisign } from "@/lib/uonisign/api";
import { textoCanais } from "./passos";
import type { ComercialLead, LembreteCliente } from "./types";

/** Lembretes ligados do funil, por lead (para o selo no card). */
export function useLembretesCliente(funilId: string | null) {
  return useQuery({
    queryKey: ["comercial_lembretes_cliente", funilId],
    enabled: !!funilId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("comercial_lembretes_cliente")
        .select("*, lead:comercial_leads!inner(funil_id)")
        .eq("lead.funil_id", funilId)
        .eq("ativo", true);
      if (error) throw error;
      return new Map((data as LembreteCliente[]).map((l) => [l.lead_id, l]));
    },
  });
}

/** Lembrete do lead (ligado ou não) e o contato usado na última proposta enviada. */
export function useContatoDaProposta(leadId: string | null) {
  return useQuery({
    queryKey: ["comercial_contato_proposta", leadId],
    enabled: !!leadId,
    queryFn: async () => {
      const db = supabase as any;
      const [l, c] = await Promise.all([
        db.from("comercial_lembretes_cliente").select("*").eq("lead_id", leadId).maybeSingle(),
        db
          .from("comercial_cotacoes")
          .select("cliente_email, cliente_telefone, status")
          .eq("lead_id", leadId)
          .not("proposta_token", "is", null)
          .is("arquivado_em", null)
          .order("proposta_enviada_em", { ascending: false })
          .limit(1),
      ]);
      if (l.error) throw l.error;
      if (c.error) throw c.error;
      const q = c.data?.[0];
      return {
        lembrete: (l.data ?? null) as LembreteCliente | null,
        email: (q?.cliente_email ?? null) as string | null,
        telefone: (q?.cliente_telefone ?? null) as string | null,
        temProposta: q?.status === "enviada",
      };
    },
  });
}

/** No cadastro do lead: situação do lembrete ao cliente, configurar e enviar agora. */
export function LembreteClienteResumo({ lead, podeEditar, onConfigurar }: { lead: ComercialLead; podeEditar: boolean; onConfigurar: () => void }) {
  const qc = useQueryClient();
  const { data } = useContatoDaProposta(lead.id);
  const l = data?.lembrete ?? null;
  const agora = useMutation({
    mutationFn: () => uonisign.lembreteAgora(lead.id),
    onSuccess: (r) => {
      for (const k of [["comercial_contato_proposta", lead.id], ["comercial_lembretes_cliente"], ["comercial_lead_passos", lead.id]]) qc.invalidateQueries({ queryKey: k });
      if (r.encerrado) toast.warning(`${r.encerrado}: os lembretes foram encerrados.`);
      else if (!r.ok) toast.error(`Lembrete não enviado (${r.erro})`);
      else if (r.erro) toast.warning(`Enviado em parte (${r.erro})`);
      else toast.success("Lembrete enviado ao cliente");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-medium">
          {l?.ativo ? <BellRing className="h-4 w-4 text-amber-600" /> : <BellOff className="h-4 w-4 text-muted-foreground" />}
          {l?.ativo ? `Lembra o cliente a cada ${l.cada_dias} dias por ${textoCanais(l.canais)}` : "Lembrete ao cliente desligado"}
        </p>
        {l && (
          <p className="text-xs text-muted-foreground">
            {l.enviados} de {l.max_envios} enviados
            {l.ativo ? ` · próximo em ${format(parseISO(l.proximo_em), "dd/MM")}` : l.encerrado_motivo ? ` · ${l.encerrado_motivo}` : ""}
          </p>
        )}
        {l?.ultimo_erro && <p className="text-xs text-destructive">Última tentativa: {l.ultimo_erro}</p>}
      </div>
      {podeEditar && (
        <div className="flex gap-2">
          {l?.ativo && (
            <Button size="sm" variant="ghost" disabled={agora.isPending} onClick={() => agora.mutate()}>
              {agora.isPending && <Loader2 className="animate-spin" />} Enviar agora
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={onConfigurar}>
            {l?.ativo ? "Alterar" : "Ligar lembrete"}
          </Button>
        </div>
      )}
    </div>
  );
}
