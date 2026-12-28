import { useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, ChevronLeft, ChevronRight, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  MAX_LINHAS,
  acharRepetidos,
  errosDaLinha,
  gerarModelo,
  interpretarPlanilha,
  lerArquivo,
  lerWhatsapp,
  paraInsert,
  type CampoAviso,
  type LinhaLead,
} from "./importacaoLeads";
import type { ComercialEtapa, ComercialFunil, ComercialLead, ComercialVendedor } from "./types";
import { formatarWhatsapp } from "./utils";

const POR_PAGINA = 50;

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  funil: ComercialFunil;
  etapas: ComercialEtapa[];
  vendedores: ComercialVendedor[];
  /** Leads já no funil, para apontar repetidos. */
  leads: ComercialLead[];
  /** Vendedores que o usuário pode escolher (null = todos, e pode deixar sem vendedor). */
  vendedoresPermitidos: Set<string> | null;
}

/** Importa leads de uma planilha: baixar modelo → subir → conferir a etapa de cada um → gravar. */
export function ImportarLeadsDialog({ open, onOpenChange, funil, etapas, vendedores, leads, vendedoresPermitidos }: Props) {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [linhas, setLinhas] = useState<LinhaLead[]>([]);
  const [arquivo, setArquivo] = useState("");
  const [lendo, setLendo] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [soAvisos, setSoAvisos] = useState(false);

  const exigeVendedor = vendedoresPermitidos !== null;
  const opcoesVendedor = useMemo(
    () => vendedores.filter((v) => v.ativo && (!vendedoresPermitidos || vendedoresPermitidos.has(v.id))),
    [vendedores, vendedoresPermitidos],
  );
  const ctx = { etapas, produtos: funil.produtos ?? [], vendedores: opcoesVendedor };

  const repetidos = useMemo(() => acharRepetidos(linhas, leads), [linhas, leads]);
  const situacao = useMemo(
    () => new Map(linhas.map((l) => [l.linha, { erros: errosDaLinha(l, etapas, exigeVendedor), avisos: Object.values(l.avisos) }])),
    [linhas, etapas, exigeVendedor],
  );
  const temAlerta = (l: LinhaLead) => {
    const s = situacao.get(l.linha)!;
    return s.erros.length > 0 || s.avisos.length > 0 || repetidos.has(l.linha);
  };
  const marcadas = linhas.filter((l) => l.incluir);
  const comErro = marcadas.filter((l) => situacao.get(l.linha)!.erros.length > 0).length;
  const etapasPendentes = marcadas.filter((l) => l.etapaPendente).length;
  const comAlerta = linhas.filter(temAlerta).length;
  const lista = soAvisos ? linhas.filter(temAlerta) : linhas;
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pag = Math.min(pagina, paginas - 1);
  const visiveis = lista.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA);

  const limpar = () => {
    setLinhas([]);
    setArquivo("");
    setPagina(0);
    setSoAvisos(false);
  };

  const mudar = (linha: number, campos: Partial<LinhaLead>) =>
    setLinhas((ls) =>
      ls.map((l) => {
        if (l.linha !== linha) return l;
        const avisos = { ...l.avisos };
        for (const c of Object.keys(campos)) delete avisos[c as CampoAviso];
        return { ...l, ...campos, avisos, etapaPendente: "etapa_id" in campos ? false : l.etapaPendente };
      }),
    );

  const aplicarEtapa = (etapaId: string) =>
    setLinhas((ls) =>
      ls.map((l) => {
        if (!l.incluir) return l;
        const { etapa_id: _, ...avisos } = l.avisos;
        return { ...l, etapa_id: etapaId, etapaPendente: false, avisos };
      }),
    );

  const abrirArquivo = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) return void toast.error("Envie um arquivo .xlsx, .xls ou .csv");
    if (f.size > 5 * 1024 * 1024) return void toast.error("Arquivo muito grande (máximo 5 MB)");
    setLendo(true);
    try {
      const lidas = interpretarPlanilha(await lerArquivo(f), ctx);
      if (lidas.length === 0) throw new Error("A planilha não tem nenhum lead preenchido");
      if (lidas.length > MAX_LINHAS)
        throw new Error(`A planilha tem ${lidas.length} leads. O máximo é ${MAX_LINHAS} por vez; divida em mais de um arquivo.`);
      const rep = acharRepetidos(lidas, leads);
      setLinhas(lidas.map((l) => ({ ...l, incluir: !rep.has(l.linha) })));
      setArquivo(f.name);
      setPagina(0);
      setSoAvisos(false);
    } catch (e: any) {
      toast.error(e?.message || "Não consegui ler a planilha");
    } finally {
      setLendo(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const baixarModelo = async () => {
    try {
      const url = URL.createObjectURL(
        new Blob([await gerarModelo(ctx)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `modelo-leads-${funil.slug}.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("Não consegui gerar o modelo");
    }
  };

  const importar = useMutation({
    mutationFn: async () => {
      // Um insert só: ou entram todos, ou nenhum.
      const { error } = await (supabase as any)
        .from("comercial_leads")
        .insert(marcadas.map((l) => paraInsert(l, funil.id, etapas)));
      if (error) throw error;
      return marcadas.length;
    },
    onSuccess: (n) => {
      toast.success(n === 1 ? "1 lead importado" : `${n} leads importados`);
      qc.invalidateQueries({ queryKey: ["comercial_leads", funil.id] });
      limpar();
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(`Nenhum lead foi importado: ${e.message}`),
  });

  const conferindo = linhas.length > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (importar.isPending) return;
        if (!o) limpar();
        onOpenChange(o);
      }}
    >
      <DialogContent
        className={cn("max-h-[90vh] overflow-hidden flex flex-col", conferindo ? "max-w-[min(1400px,96vw)]" : "max-w-xl")}
        // Clique fora não descarta a conferência.
        onInteractOutside={(e) => conferindo && e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Importar leads</DialogTitle>
          <DialogDescription>
            {conferindo
              ? `${arquivo} · confira a etapa de cada lead antes de importar para ${funil.nome}.`
              : `Os leads entram no funil ${funil.nome} depois que você conferir.`}
          </DialogDescription>
        </DialogHeader>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          aria-label="Planilha de leads"
          onChange={(e) => abrirArquivo(e.target.files?.[0])}
        />

        {!conferindo ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border p-4">
              <FileSpreadsheet className="h-8 w-8 shrink-0 text-green-600" />
              <div className="flex-1 min-w-0 text-sm">
                <p className="font-medium">Modelo em Excel</p>
                <p className="text-muted-foreground">Já vem com a coluna Quem indicou e as etapas, produtos e vendedores aceitos.</p>
              </div>
              <Button variant="outline" onClick={baixarModelo}>
                <Download className="h-4 w-4" /> Baixar modelo
              </Button>
            </div>
            <button
              type="button"
              disabled={lendo}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                abrirArquivo(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                "w-full rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors hover:bg-muted/40",
                arrastando && "border-primary bg-muted/40",
              )}
            >
              {lendo ? (
                <Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin text-muted-foreground" />
              ) : (
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              )}
              <p className="text-sm font-medium">{lendo ? "Lendo a planilha..." : "Clique ou arraste a planilha preenchida"}</p>
              <p className="text-xs text-muted-foreground mt-1">.xlsx, .xls ou .csv · até {MAX_LINHAS} leads. O arquivo do Exportar também serve.</p>
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <Selecao
                rotulo="Aplicar etapa aos marcados"
                className="w-[230px]"
                valor=""
                onChange={(v) => v && aplicarEtapa(v)}
                opcoes={[{ v: "", t: "Aplicar etapa aos marcados" }, ...etapas.map((e) => ({ v: e.id, t: e.nome }))]}
              />
              {comAlerta > 0 && (
                <label className="flex items-center gap-2 text-muted-foreground">
                  <Switch
                    checked={soAvisos}
                    onCheckedChange={(v) => {
                      setSoAvisos(v);
                      setPagina(0);
                    }}
                  />
                  Só com avisos ({comAlerta})
                </label>
              )}
              <span className="text-muted-foreground sm:ml-auto">
                {marcadas.length} de {linhas.length} marcados
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-auto rounded-xl border">
              <table className="w-full min-w-[1240px] text-sm">
                <thead className="sticky top-0 z-10 bg-muted text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="p-2 w-14">
                      <Checkbox
                        aria-label="Marcar todos"
                        checked={marcadas.length === linhas.length ? true : marcadas.length > 0 ? "indeterminate" : false}
                        onCheckedChange={(v) => setLinhas((ls) => ls.map((l) => ({ ...l, incluir: v === true })))}
                      />
                    </th>
                    <th className="p-2 font-medium">Nome</th>
                    <th className="p-2 font-medium">Associação</th>
                    <th className="p-2 font-medium">Cargo</th>
                    <th className="p-2 font-medium">WhatsApp</th>
                    <th className="p-2 font-medium">Produto</th>
                    <th className="p-2 font-medium w-[200px]">Etapa</th>
                    <th className="p-2 font-medium">Vendedor</th>
                    <th className="p-2 font-medium">Quem indicou</th>
                  </tr>
                </thead>
                <tbody>
                  {visiveis.map((l) => (
                    <LinhaTabela
                      key={l.linha}
                      l={l}
                      etapas={etapas}
                      produtos={funil.produtos ?? []}
                      vendedores={opcoesVendedor}
                      exigeVendedor={exigeVendedor}
                      erros={situacao.get(l.linha)!.erros}
                      avisos={[...situacao.get(l.linha)!.avisos, repetidos.get(l.linha)].filter(Boolean) as string[]}
                      mudar={mudar}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {paginas > 1 && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Button variant="ghost" size="icon" aria-label="Página anterior" disabled={pag === 0} onClick={() => setPagina(pag - 1)}>
                  <ChevronLeft />
                </Button>
                Página {pag + 1} de {paginas}
                <Button variant="ghost" size="icon" aria-label="Próxima página" disabled={pag >= paginas - 1} onClick={() => setPagina(pag + 1)}>
                  <ChevronRight />
                </Button>
              </div>
            )}

            <DialogFooter className="items-center gap-2 sm:space-x-0">
              <p className={cn("text-sm sm:mr-auto", comErro > 0 ? "text-destructive" : "text-amber-700")}>
                {comErro > 0
                  ? `${comErro} ${comErro === 1 ? "lead marcado precisa" : "leads marcados precisam"} de correção (em vermelho).`
                  : etapasPendentes > 0
                    ? `${etapasPendentes} ${etapasPendentes === 1 ? "lead vai entrar" : "leads vão entrar"} na etapa inicial, sem validação sua.`
                    : ""}
              </p>
              <Button variant="outline" onClick={limpar} disabled={importar.isPending}>
                Trocar planilha
              </Button>
              <Button onClick={() => importar.mutate()} disabled={importar.isPending || marcadas.length === 0 || comErro > 0}>
                {importar.isPending && <Loader2 className="animate-spin" />}
                Importar {marcadas.length} {marcadas.length === 1 ? "lead" : "leads"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function LinhaTabela({
  l,
  etapas,
  produtos,
  vendedores,
  exigeVendedor,
  erros,
  avisos,
  mudar,
}: {
  l: LinhaLead;
  etapas: ComercialEtapa[];
  produtos: string[];
  vendedores: ComercialVendedor[];
  exigeVendedor: boolean;
  erros: string[];
  avisos: string[];
  mudar: (linha: number, campos: Partial<LinhaLead>) => void;
}) {
  const etapa = etapas.find((e) => e.id === l.etapa_id);
  const campo = (k: "nome" | "associacao" | "cargo" | "indicador_nome", rotulo: string) => (
    <Input
      className="h-9 min-w-[120px]"
      aria-label={`${rotulo}, linha ${l.linha}`}
      value={l[k]}
      onChange={(e) => mudar(l.linha, { [k]: e.target.value })}
    />
  );
  return (
    <>
      <tr className={cn("border-t align-top", !l.incluir && "opacity-50")}>
        <td className="p-2">
          <label className="flex items-center gap-2 h-9 text-xs text-muted-foreground" title={`Linha ${l.linha} da planilha`}>
            <Checkbox
              aria-label={`Importar linha ${l.linha}`}
              checked={l.incluir}
              onCheckedChange={(v) => mudar(l.linha, { incluir: v === true })}
            />
            {l.linha}
          </label>
        </td>
        <td className="p-2">{campo("nome", "Nome")}</td>
        <td className="p-2">{campo("associacao", "Associação")}</td>
        <td className="p-2">{campo("cargo", "Cargo")}</td>
        <td className="p-2">
          <CampoWhatsapp valor={l.whatsapp} rotulo={`WhatsApp, linha ${l.linha}`} onChange={(v) => mudar(l.linha, { whatsapp: v })} />
        </td>
        <td className="p-2">
          <Selecao
            rotulo={`Produto, linha ${l.linha}`}
            valor={l.produto}
            alerta={!!l.avisos.produto}
            onChange={(v) => mudar(l.linha, { produto: v })}
            opcoes={[{ v: "", t: "Não informado" }, ...produtos.map((p) => ({ v: p, t: p }))]}
          />
        </td>
        <td className="p-2 space-y-1">
          <Selecao
            rotulo={`Etapa, linha ${l.linha}`}
            valor={l.etapa_id}
            cor={etapa?.cor}
            alerta={l.etapaPendente}
            onChange={(v) => mudar(l.linha, { etapa_id: v })}
            opcoes={etapas.map((e) => ({ v: e.id, t: e.nome }))}
          />
          {etapa?.tipo === "perdido" && (
            <Input
              className="h-9"
              placeholder="Motivo do cancelamento"
              aria-label={`Motivo do cancelamento, linha ${l.linha}`}
              value={l.motivo_perda}
              onChange={(e) => mudar(l.linha, { motivo_perda: e.target.value })}
            />
          )}
        </td>
        <td className="p-2">
          <Selecao
            rotulo={`Vendedor, linha ${l.linha}`}
            valor={l.vendedor_id}
            alerta={!!l.avisos.vendedor_id}
            onChange={(v) => mudar(l.linha, { vendedor_id: v })}
            opcoes={[{ v: "", t: exigeVendedor ? "Escolha" : "Sem vendedor" }, ...vendedores.map((v) => ({ v: v.id, t: v.nome }))]}
          />
        </td>
        <td className="p-2">{campo("indicador_nome", "Quem indicou")}</td>
      </tr>
      {(erros.length > 0 || avisos.length > 0) && (
        <tr>
          <td />
          <td colSpan={8} className="px-2 pb-2 text-xs">
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              <AlertTriangle className={cn("h-3.5 w-3.5", erros.length && l.incluir ? "text-destructive" : "text-amber-600")} />
              {erros.map((t) => (
                <span key={t} className={l.incluir ? "text-destructive" : "text-muted-foreground"}>
                  {t}
                </span>
              ))}
              {avisos.map((t) => (
                <span key={t} className="text-amber-700">
                  {t}
                </span>
              ))}
            </span>
          </td>
        </tr>
      )}
    </>
  );
}

/** Mostra formatado e só grava os dígitos ao sair do campo (dá para colar com +55). */
function CampoWhatsapp({ valor, rotulo, onChange }: { valor: string; rotulo: string; onChange: (v: string) => void }) {
  const [rascunho, setRascunho] = useState<string | null>(null);
  return (
    <Input
      className="h-9 min-w-[150px]"
      inputMode="tel"
      aria-label={rotulo}
      value={rascunho ?? formatarWhatsapp(valor)}
      onChange={(e) => setRascunho(e.target.value)}
      onBlur={() => {
        if (rascunho !== null) onChange(lerWhatsapp(rascunho).numero);
        setRascunho(null);
      }}
    />
  );
}

/** Select nativo: são 3 por linha, e o do Radix pesaria com 50 linhas na tela. */
function Selecao({
  valor,
  onChange,
  opcoes,
  rotulo,
  cor,
  alerta,
  className,
}: {
  valor: string;
  onChange: (v: string) => void;
  opcoes: { v: string; t: string }[];
  rotulo: string;
  cor?: string;
  alerta?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative block min-w-[140px]", className)}>
      {cor && <span className="absolute left-2.5 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full" style={{ backgroundColor: cor }} />}
      <select
        aria-label={rotulo}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-9 w-full rounded-md border border-input bg-background pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          cor ? "pl-6" : "pl-2",
          alerta && "border-amber-500 bg-amber-500/10",
        )}
      >
        {opcoes.map((o) => (
          <option key={o.v} value={o.v}>
            {o.t}
          </option>
        ))}
      </select>
    </span>
  );
}
