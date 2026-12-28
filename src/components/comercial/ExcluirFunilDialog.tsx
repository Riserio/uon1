import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ComercialEtapa, ComercialFunil } from "./types";

const igual = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Etapa equivalente no funil de destino: mesmo nome, senão mesmo passo ou tipo, senão a primeira. */
export function etapaEquivalente(origem: ComercialEtapa, destino: ComercialEtapa[]): ComercialEtapa {
  return (
    destino.find((e) => igual(e.nome, origem.nome)) ??
    (origem.acao ? destino.find((e) => e.acao === origem.acao) : undefined) ??
    (origem.tipo !== "aberta" ? destino.find((e) => e.tipo === origem.tipo) : undefined) ??
    destino[0]
  );
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  funil: ComercialFunil;
  etapas: ComercialEtapa[];
  funis: ComercialFunil[];
  /** Recebe o funil para onde os leads foram (null = nenhum). */
  onExcluido: (destinoId: string | null) => void;
}

/**
 * Exclui o funil. Lead nunca é excluído: se houver, vai antes para outro funil.
 * O banco também recusa apagar um funil que ainda tenha leads.
 */
export function ExcluirFunilDialog({ open, onOpenChange, funil, etapas, funis, onExcluido }: Props) {
  const qc = useQueryClient();
  const [nome, setNome] = useState("");
  const [destinoId, setDestinoId] = useState("");
  const outros = funis.filter((f) => f.id !== funil.id);

  useEffect(() => {
    if (!open) return;
    setNome("");
    setDestinoId("");
  }, [open, funil.id]);

  const { data: total, isLoading } = useQuery({
    queryKey: ["comercial_funil_total_leads", funil.id],
    enabled: open,
    staleTime: 0,
    queryFn: async () => {
      const { count, error } = await (supabase as any).from("comercial_leads").select("id", { count: "exact", head: true }).eq("funil_id", funil.id);
      if (error) throw error;
      return (count ?? 0) as number;
    },
  });
  const temLeads = (total ?? 0) > 0;
  const destino = outros.find((f) => f.id === destinoId) ?? null;
  const pronto = total !== undefined && igual(nome, funil.nome) && (!temLeads || !!destino);

  const excluir = useMutation({
    mutationFn: async () => {
      const db = supabase as any;
      const ok = async (q: any) => {
        const { data, error } = await q;
        if (error) throw error;
        return data;
      };
      // desativa antes: o QR code para de receber leads durante a mudança
      if (funil.ativo) await ok(db.from("comercial_funis").update({ ativo: false }).eq("id", funil.id));
      try {
        if (temLeads) {
          const paraEtapas = (await ok(db.from("comercial_etapas").select("*").eq("funil_id", destino!.id).order("ordem"))) as ComercialEtapa[];
          if (!paraEtapas.length) throw new Error(`O funil ${destino!.nome} não tem etapas`);
          // mudar de etapa limpa o follow-up: guarda para repor
          const followups = (await ok(
            db.from("comercial_leads").select("id, proximo_contato_em").eq("funil_id", funil.id).not("proximo_contato_em", "is", null),
          )) as { id: string; proximo_contato_em: string }[];
          for (const e of etapas) {
            await ok(
              db
                .from("comercial_leads")
                .update({ funil_id: destino!.id, etapa_id: etapaEquivalente(e, paraEtapas).id })
                .eq("funil_id", funil.id)
                .eq("etapa_id", e.id),
            );
          }
          for (const l of followups) await ok(db.from("comercial_leads").update({ proximo_contato_em: l.proximo_contato_em }).eq("id", l.id));
        }
        const apagados = await ok(db.from("comercial_funis").delete().eq("id", funil.id).select("id"));
        if (!apagados?.length) throw new Error("Você não tem permissão para excluir este funil");
      } catch (e: any) {
        if (funil.ativo) await db.from("comercial_funis").update({ ativo: true }).eq("id", funil.id);
        throw e?.code === "23503" || e?.code === "23001" ? new Error("O funil ainda tem leads e não foi excluído. Tente de novo.") : e;
      }
    },
    onSuccess: () => {
      toast.success(temLeads ? `Funil excluído. ${total} ${total === 1 ? "lead foi" : "leads foram"} para ${destino!.nome}.` : "Funil excluído");
      onExcluido(temLeads ? destino!.id : null);
      onOpenChange(false);
      qc.invalidateQueries({ queryKey: ["comercial_funis"] });
      qc.invalidateQueries({ queryKey: ["comercial_leads"] });
      qc.invalidateQueries({ queryKey: ["comercial_cotacoes"] });
      qc.invalidateQueries({ queryKey: ["comercial_lembretes_cliente"] });
    },
    onError: (e: Error) => {
      toast.error(e.message);
      qc.invalidateQueries({ queryKey: ["comercial_leads"] });
      qc.invalidateQueries({ queryKey: ["comercial_funil_total_leads", funil.id] });
    },
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !excluir.isPending && onOpenChange(o)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Excluir o funil “{funil.nome}”?</DialogTitle>
          <DialogDescription>
            O funil, as etapas e o endereço do QR code são apagados. Não dá para desfazer.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Contando os leads...</p>
        ) : (
          <div className="space-y-4">
            {temLeads &&
              (outros.length > 0 ? (
                <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                  <Label>
                    Este funil tem {total} {total === 1 ? "lead" : "leads"}. Para qual funil {total === 1 ? "ele vai" : "eles vão"}?
                  </Label>
                  <Select value={destinoId} onValueChange={setDestinoId}>
                    <SelectTrigger aria-label="Funil de destino">
                      <SelectValue placeholder="Escolha o funil" />
                    </SelectTrigger>
                    <SelectContent>
                      {outros.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.nome}
                          {!f.ativo && " (inativo)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Cotações, comentários e histórico vão junto. Cada lead entra na etapa de mesmo nome ou na equivalente.
                  </p>
                </div>
              ) : (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
                  Este funil tem {total} {total === 1 ? "lead" : "leads"} e é o único. Crie outro funil para receber os leads antes de excluir este.
                </p>
              ))}
            <div className="space-y-2">
              <Label htmlFor="excluir-funil-nome">
                Para confirmar, digite <b>{funil.nome}</b>
              </Label>
              <Input id="excluir-funil-nome" autoComplete="off" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={excluir.isPending}>
            Cancelar
          </Button>
          <Button variant="destructive" disabled={!pronto || excluir.isPending} onClick={() => excluir.mutate()}>
            {excluir.isPending && <Loader2 className="animate-spin" />} Excluir funil
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
