import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ETAPAS_PADRAO, PRODUTOS_PADRAO, type ComercialEtapa, type ComercialFunil, type EtapaAcao, type EtapaTipo } from "./types";
import { useFormulariosPublicados } from "./EnviarFormulario";
import { slugify } from "./utils";

type EtapaForm = { id?: string; nome: string; cor: string; tipo: EtapaTipo; acao: EtapaAcao | null };

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** null = novo funil */
  funil: ComercialFunil | null;
  etapas: ComercialEtapa[];
  onSalvo: (funilId: string) => void;
  /** Abre a exclusão do funil (só para quem pode). */
  onExcluir?: () => void;
}

const NENHUM = "__nenhum__";

/** Tipo da etapa + o que a tela pergunta quando um lead chega nela. */
const COMPORTAMENTOS: { valor: string; tipo: EtapaTipo; acao: EtapaAcao | null; rotulo: string }[] = [
  { valor: "aberta", tipo: "aberta", acao: null, rotulo: "Em andamento" },
  { valor: "aberta:contato", tipo: "aberta", acao: "contato", rotulo: "Pergunta como foi o contato" },
  { valor: "aberta:reuniao", tipo: "aberta", acao: "reuniao", rotulo: "Marca a reunião" },
  { valor: "aberta:proposta", tipo: "aberta", acao: "proposta", rotulo: "Gera ou lembra a proposta" },
  { valor: "aberta:aguardando", tipo: "aberta", acao: "aguardando", rotulo: "Lembra o cliente" },
  { valor: "ganho", tipo: "ganho", acao: null, rotulo: "Fechado (ganho)" },
  { valor: "perdido", tipo: "perdido", acao: null, rotulo: "Cancelado (c/ motivo)" },
];
const comportamento = (e: EtapaForm) => (e.tipo === "aberta" && e.acao ? `aberta:${e.acao}` : e.tipo);

export function FunilConfigDialog({ open, onOpenChange, funil, etapas, onSalvo, onExcluir }: Props) {
  const qc = useQueryClient();
  const [nome, setNome] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEditado, setSlugEditado] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [ativo, setAtivo] = useState(true);
  const [produtos, setProdutos] = useState<string[]>([]);
  const [novoProduto, setNovoProduto] = useState("");
  const [formularioId, setFormularioId] = useState(NENHUM);
  const { data: formularios = [] } = useFormulariosPublicados(open);
  const [listaEtapas, setListaEtapas] = useState<EtapaForm[]>([]);

  useEffect(() => {
    if (!open) return;
    setNome(funil?.nome ?? "");
    setSlug(funil?.slug ?? "");
    setSlugEditado(!!funil);
    setDescricao(funil?.descricao ?? "Cadastre seus dados e nossa equipe entra em contato.");
    setAtivo(funil?.ativo ?? true);
    setProdutos(funil ? [...funil.produtos] : [...PRODUTOS_PADRAO]);
    setNovoProduto("");
    setFormularioId(funil?.formulario_id ?? NENHUM);
    setListaEtapas(
      funil
        ? etapas.map((e) => ({ id: e.id, nome: e.nome, cor: e.cor, tipo: e.tipo, acao: e.acao ?? null }))
        : ETAPAS_PADRAO.map((e) => ({ nome: e.nome, cor: e.cor, tipo: e.tipo, acao: e.acao ?? null })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, funil?.id]);

  const setEtapa = (i: number, patch: Partial<EtapaForm>) =>
    setListaEtapas((l) => l.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const moverEtapa = (i: number, d: -1 | 1) =>
    setListaEtapas((l) => {
      const n = [...l];
      const j = i + d;
      if (j < 0 || j >= n.length) return l;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const salvar = useMutation({
    mutationFn: async () => {
      const s = slugify(slug || nome);
      if (!nome.trim() || !s) throw new Error("Informe o nome do funil");
      const etapasValidas = listaEtapas.map((e) => ({ ...e, nome: e.nome.trim() })).filter((e) => e.nome);
      if (etapasValidas.length === 0) throw new Error("O funil precisa de pelo menos uma etapa");
      if (etapasValidas[0].tipo !== "aberta") throw new Error("A primeira etapa (onde entram os leads novos) precisa ser “Em andamento”");

      const dados = { nome: nome.trim(), slug: s, descricao: descricao.trim() || null, ativo, produtos, formulario_id: formularioId === NENHUM ? null : formularioId };
      let funilId = funil?.id;
      if (funil) {
        const { error } = await (supabase as any).from("comercial_funis").update(dados).eq("id", funil.id);
        if (error) throw traduzir(error, s);
      } else {
        const { data, error } = await (supabase as any).from("comercial_funis").insert(dados).select("id").single();
        if (error) throw traduzir(error, s);
        funilId = data.id;
      }

      // Etapas: remove as excluídas, atualiza as existentes e cria as novas.
      const manter = new Set(etapasValidas.filter((e) => e.id).map((e) => e.id));
      for (const e of etapas) {
        if (manter.has(e.id)) continue;
        const { error } = await (supabase as any).from("comercial_etapas").delete().eq("id", e.id);
        if (error) {
          if (error.code === "23503") throw new Error(`A etapa “${e.nome}” tem leads — mova-os antes de excluí-la`);
          throw error;
        }
      }
      for (const [i, e] of etapasValidas.entries()) {
        const linha = { funil_id: funilId, nome: e.nome, cor: e.cor, tipo: e.tipo, acao: e.tipo === "aberta" ? e.acao : null, ordem: i + 1 };
        const q = (supabase as any).from("comercial_etapas");
        const { error } = e.id ? await q.update(linha).eq("id", e.id) : await q.insert(linha);
        if (error) throw error;
      }
      return funilId as string;
    },
    onSuccess: (id) => {
      toast.success("Funil salvo");
      qc.invalidateQueries({ queryKey: ["comercial_funis"] });
      qc.invalidateQueries({ queryKey: ["comercial_etapas", id] });
      onSalvo(id);
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{funil ? "Configurar funil" : "Novo funil"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input
                value={nome}
                placeholder="Fenaprove / Virada Regulatória"
                onChange={(e) => {
                  setNome(e.target.value);
                  if (!slugEditado) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Endereço do cadastro</Label>
              <div className="flex items-center gap-1">
                <span className="text-sm text-muted-foreground">/c/</span>
                <Input
                  value={slug}
                  onChange={(e) => {
                    setSlugEditado(true);
                    setSlug(slugify(e.target.value));
                  }}
                />
              </div>
              {funil && funil.slug !== slugify(slug) && (
                <p className="text-xs text-destructive">QR codes já impressos com o endereço antigo deixam de funcionar.</p>
              )}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Texto da página de cadastro</Label>
              <Input value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <label className="flex items-center gap-3 text-sm sm:col-span-2">
              <Switch checked={ativo} onCheckedChange={setAtivo} />
              Funil ativo (desativado, a página do QR code fica indisponível)
            </label>
          </div>

          <div className="space-y-2">
            <Label>Produtos</Label>
            <div className="flex flex-wrap gap-2">
              {produtos.map((p) => (
                <span key={p} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm">
                  {p}
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setProdutos((l) => l.filter((x) => x !== p))}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const p = novoProduto.trim();
                if (p && !produtos.includes(p)) setProdutos((l) => [...l, p]);
                setNovoProduto("");
              }}
            >
              <Input placeholder="Adicionar produto" value={novoProduto} onChange={(e) => setNovoProduto(e.target.value)} />
              <Button type="submit" variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </form>
          </div>

          <div className="space-y-2">
            <Label>Formulário das boas-vindas</Label>
            <Select value={formularioId} onValueChange={setFormularioId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NENHUM}>Escolher na hora</SelectItem>
                {formularios.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.titulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Enviado ao cliente quando o negócio fecha. Dá para trocar em cada envio.</p>
          </div>

          <div className="space-y-2">
            <Label>Etapas do kanban</Label>
            <p className="text-xs text-muted-foreground">A primeira etapa recebe os leads novos (inclusive os do QR code). Ao lado, o que acontece quando um lead chega na etapa.</p>
            <div className="space-y-2">
              {listaEtapas.map((e, i) => (
                <div key={e.id ?? `nova-${i}`} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={e.cor}
                    onChange={(ev) => setEtapa(i, { cor: ev.target.value })}
                    className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border bg-transparent p-1"
                  />
                  <Input value={e.nome} onChange={(ev) => setEtapa(i, { nome: ev.target.value })} />
                  <Select
                    value={comportamento(e)}
                    onValueChange={(v) => {
                      const c = COMPORTAMENTOS.find((x) => x.valor === v)!;
                      setEtapa(i, { tipo: c.tipo, acao: c.acao });
                    }}
                  >
                    <SelectTrigger className="w-[230px] shrink-0" aria-label={`Ao chegar em ${e.nome || "nova etapa"}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPORTAMENTOS.map((c) => (
                        <SelectItem key={c.valor} value={c.valor}>
                          {c.rotulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="ghost" size="icon" onClick={() => moverEtapa(i, -1)} disabled={i === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => moverEtapa(i, 1)}
                    disabled={i === listaEtapas.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setListaEtapas((l) => l.filter((_, j) => j !== i))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setListaEtapas((l) => [...l, { nome: "", cor: "#64748b", tipo: "aberta", acao: null }])}
            >
              <Plus className="h-4 w-4 mr-1" /> Etapa
            </Button>
          </div>
        </div>

        <DialogFooter className="gap-2">
          {funil && onExcluir && (
            <Button variant="ghost" className="text-destructive hover:text-destructive sm:mr-auto" onClick={onExcluir}>
              <Trash2 className="h-4 w-4" /> Excluir funil
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={() => salvar.mutate()} disabled={salvar.isPending}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function traduzir(error: any, slug: string) {
  if (error?.code === "23505") return new Error(`O endereço /c/${slug} já está em uso`);
  return error;
}
