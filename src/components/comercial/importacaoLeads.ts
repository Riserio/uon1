import type { ComercialEtapa, ComercialLead, ComercialVendedor } from "./types";
import { somenteDigitos } from "./utils";

/** Um único insert por importação (tudo ou nada): o limite mantém a gravação rápida no banco. */
export const MAX_LINHAS = 500;
const LINHAS_FORMATADAS = 500;

export type Celula = string | number | boolean | Date | null | undefined;

export interface LinhaLead {
  /** Número da linha na planilha (para o usuário achar no Excel). */
  linha: number;
  incluir: boolean;
  nome: string;
  associacao: string;
  cargo: string;
  whatsapp: string;
  produto: string;
  etapa_id: string;
  vendedor_id: string;
  indicador_nome: string;
  motivo_perda: string;
  observacoes: string;
  /** A planilha não trouxe uma etapa válida e o usuário ainda não escolheu. */
  etapaPendente: boolean;
  /** Avisos da leitura, por campo; saem quando o usuário corrige o campo. */
  avisos: Partial<Record<CampoAviso, string>>;
}
export type CampoAviso = "etapa_id" | "produto" | "vendedor_id" | "whatsapp";

type Campo = "nome" | "associacao" | "cargo" | "whatsapp" | "produto" | "etapa" | "vendedor" | "indicador" | "motivo" | "observacoes";

const COLUNAS: { campo: Campo; titulo: string; largura: number; aceita: string[] }[] = [
  { campo: "nome", titulo: "Nome", largura: 28, aceita: ["nome do cliente", "nome do lead", "cliente", "lead", "contato"] },
  { campo: "associacao", titulo: "Associação", largura: 28, aceita: ["nome da associacao", "empresa"] },
  { campo: "cargo", titulo: "Cargo", largura: 18, aceita: ["funcao"] },
  { campo: "whatsapp", titulo: "WhatsApp", largura: 18, aceita: ["telefone", "celular", "fone", "whats", "zap"] },
  { campo: "produto", titulo: "Produto", largura: 24, aceita: ["produto de interesse"] },
  { campo: "etapa", titulo: "Etapa", largura: 26, aceita: ["status", "situacao"] },
  { campo: "vendedor", titulo: "Vendedor", largura: 24, aceita: ["responsavel", "vendedor responsavel"] },
  {
    campo: "indicador",
    titulo: "Quem indicou",
    largura: 24,
    aceita: ["indicador", "nome do indicador", "indicado por", "indicacao", "quem indicou?"],
  },
  { campo: "motivo", titulo: "Motivo cancelamento", largura: 26, aceita: ["motivo do cancelamento", "motivo"] },
  { campo: "observacoes", titulo: "Observações", largura: 36, aceita: ["observacao", "obs"] },
];

export const normalizar = (v: unknown) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const texto = (v: Celula) => String(v ?? "").replace(/\s+/g, " ").trim();

/** Só dígitos, sem o 55. Número do Excel vem inteiro mesmo quando a célula mostra "3,2E+10". */
export function lerWhatsapp(v: Celula): { numero: string; cortado: boolean } {
  const t = typeof v === "number" ? v.toFixed(0) : texto(v);
  // CSV salvo pelo Excel com "3,2E+10" escrito: os dígitos já se perderam.
  if (/^\d+([.,]\d+)?e\+?\d+$/i.test(t)) return { numero: "", cortado: true };
  let d = somenteDigitos(t.replace(/^(\d{10,})[.,]0+$/, "$1")).replace(/^0+/, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return { numero: d, cortado: false };
}

/** Localiza o cabeçalho nas primeiras linhas; nulo quando não há coluna Nome. */
function acharCabecalho(linhas: Celula[][]) {
  for (let i = 0; i < Math.min(linhas.length, 15); i++) {
    const titulos = (linhas[i] ?? []).map(normalizar);
    const mapa = new Map<Campo, number>();
    for (const c of COLUNAS) {
      // O título exato vence os apelidos (ex.: "Nome" antes de "Contato").
      for (const nome of [normalizar(c.titulo), ...c.aceita]) {
        const idx = titulos.indexOf(nome);
        if (idx >= 0) {
          mapa.set(c.campo, idx);
          break;
        }
      }
    }
    if (mapa.has("nome") && mapa.size >= 2) return { indice: i, mapa };
  }
  return null;
}

export interface ContextoImportacao {
  etapas: ComercialEtapa[];
  produtos: string[];
  /** Vendedores que o usuário pode atribuir. */
  vendedores: ComercialVendedor[];
}

export function interpretarPlanilha(linhas: Celula[][], ctx: ContextoImportacao): LinhaLead[] {
  const cab = acharCabecalho(linhas);
  if (!cab) throw new Error("Não encontrei as colunas da planilha. Ela precisa ter Nome e as demais colunas do modelo.");
  const porNome = <T,>(itens: T[], nome: (i: T) => string) => new Map(itens.map((i) => [normalizar(nome(i)), i]));
  const etapas = porNome(ctx.etapas, (e) => e.nome);
  const produtos = porNome(ctx.produtos, (p) => p);
  const vendedores = porNome(ctx.vendedores, (v) => v.nome);
  const inicial = ctx.etapas.find((e) => e.tipo === "aberta") ?? ctx.etapas[0];

  const saida: LinhaLead[] = [];
  for (let i = cab.indice + 1; i < linhas.length; i++) {
    const cel = (c: Campo): Celula => {
      const idx = cab.mapa.get(c);
      return idx === undefined ? "" : linhas[i]?.[idx];
    };
    if (COLUNAS.every((c) => !texto(cel(c.campo)))) continue;

    const avisos: LinhaLead["avisos"] = {};
    const zap = lerWhatsapp(cel("whatsapp"));
    if (zap.cortado) avisos.whatsapp = "O Excel cortou o número do WhatsApp; digite de novo";
    const tEtapa = texto(cel("etapa"));
    const etapa = etapas.get(normalizar(tEtapa));
    if (!etapa) avisos.etapa_id = tEtapa ? `Etapa "${tEtapa}" não existe no funil` : "Sem etapa na planilha";
    const tProduto = texto(cel("produto"));
    const produto = produtos.get(normalizar(tProduto));
    if (tProduto && !produto) avisos.produto = `Produto "${tProduto}" não existe no funil`;
    const tVendedor = texto(cel("vendedor"));
    const vendedor = vendedores.get(normalizar(tVendedor));
    if (tVendedor && !vendedor) avisos.vendedor_id = `Vendedor "${tVendedor}" não encontrado`;
    const indicador = texto(cel("indicador"));

    saida.push({
      linha: i + 1,
      incluir: true,
      nome: texto(cel("nome")),
      associacao: texto(cel("associacao")),
      cargo: texto(cel("cargo")),
      whatsapp: zap.numero,
      produto: produto ?? "",
      etapa_id: (etapa ?? inicial)?.id ?? "",
      vendedor_id: vendedor?.id ?? "",
      indicador_nome: /^(nao|n\/a|-+|ninguem)$/.test(normalizar(indicador)) ? "" : indicador,
      motivo_perda: texto(cel("motivo")),
      observacoes: String(cel("observacoes") ?? "").trim(),
      etapaPendente: !etapa,
      avisos,
    });
  }
  return saida;
}

const chaveNome = (l: { nome: string; associacao: string | null }) => `${normalizar(l.nome)}|${normalizar(l.associacao)}`;
const chaveZap = (v: string | null) => lerWhatsapp(v).numero;

/** Por linha da planilha: por que ela parece repetida (no funil ou na própria planilha). */
export function acharRepetidos(linhas: LinhaLead[], leads: ComercialLead[]) {
  const zapFunil = new Map<string, string>();
  const nomeFunil = new Set<string>();
  for (const l of leads) {
    const z = chaveZap(l.whatsapp);
    if (z) zapFunil.set(z, l.nome);
    nomeFunil.add(chaveNome(l));
  }
  const zapVisto = new Map<string, number>();
  const nomeVisto = new Map<string, number>();
  const motivos = new Map<number, string>();
  for (const l of linhas) {
    const z = l.whatsapp;
    const n = chaveNome(l);
    if (z && zapFunil.has(z)) motivos.set(l.linha, `WhatsApp já está no funil (${zapFunil.get(z)})`);
    else if (z && zapVisto.has(z)) motivos.set(l.linha, `Mesmo WhatsApp da linha ${zapVisto.get(z)}`);
    // Sem WhatsApp para comparar, vale nome + associação.
    else if (!z && l.nome && nomeFunil.has(n)) motivos.set(l.linha, "Mesmo nome e associação já estão no funil");
    else if (!z && l.nome && nomeVisto.has(n)) motivos.set(l.linha, `Mesmo nome e associação da linha ${nomeVisto.get(n)}`);
    if (z && !zapVisto.has(z)) zapVisto.set(z, l.linha);
    if (!nomeVisto.has(n)) nomeVisto.set(n, l.linha);
  }
  return motivos;
}

/** O que impede gravar a linha (mesmas regras do cadastro manual). */
export function errosDaLinha(l: LinhaLead, etapas: ComercialEtapa[], exigeVendedor: boolean): string[] {
  const erros: string[] = [];
  if (l.nome.trim().length < 2) erros.push("Informe o nome");
  if (l.whatsapp && l.whatsapp.length < 10) erros.push("WhatsApp incompleto (use DDD)");
  if (etapas.find((e) => e.id === l.etapa_id)?.tipo === "perdido" && !l.motivo_perda.trim())
    erros.push("Informe o motivo do cancelamento");
  if (exigeVendedor && !l.vendedor_id) erros.push("Escolha o vendedor");
  return erros;
}

export function paraInsert(l: LinhaLead, funilId: string, etapas: ComercialEtapa[]) {
  const indicador = l.indicador_nome.trim();
  return {
    funil_id: funilId,
    etapa_id: l.etapa_id,
    nome: l.nome.trim(),
    associacao: l.associacao.trim() || null,
    cargo: l.cargo.trim() || null,
    whatsapp: l.whatsapp || null,
    vendedor_id: l.vendedor_id || null,
    produto: l.produto || null,
    indicacao_externa: !!indicador,
    indicador_nome: indicador || null,
    motivo_perda: etapas.find((e) => e.id === l.etapa_id)?.tipo === "perdido" ? l.motivo_perda.trim() : null,
    observacoes: l.observacoes.trim() || null,
  };
}

/** Lê .xlsx, .xls ou .csv (inclusive o CSV do botão Exportar). */
export async function lerArquivo(arquivo: File): Promise<Celula[][]> {
  const XLSX = await import("xlsx");
  const buf = await arquivo.arrayBuffer();
  let wb;
  if (/\.(csv|txt)$/i.test(arquivo.name)) {
    let conteudo: string;
    try {
      conteudo = new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      conteudo = new TextDecoder("windows-1252").decode(buf); // CSV salvo pelo Excel em português
    }
    // raw: mantém o texto como está (telefone não vira número nem data).
    wb = XLSX.read(conteudo.replace(/^\ufeff/, ""), { type: "string", raw: true });
  } else {
    wb = XLSX.read(buf, { type: "array" });
  }
  const aba = wb.SheetNames.find((n) => normalizar(n) === "leads") ?? wb.SheetNames[0];
  // blankrows: preserva a numeração das linhas do Excel.
  const ws = wb.Sheets[aba];
  if (!ws?.["!ref"]) return [];
  const area = XLSX.utils.decode_range(ws["!ref"]);
  area.s.r = 0;
  return XLSX.utils.sheet_to_json<Celula[]>(ws, { header: 1, raw: true, defval: "", blankrows: true, range: area });
}

/** Modelo .xlsx: aba "Leads" para preencher e aba "Opções" com o que o funil aceita. */
export async function gerarModelo(ctx: ContextoImportacao): Promise<ArrayBuffer> {
  const XLSX = await import("xlsx");
  const titulos = COLUNAS.map((c) => c.titulo);
  const ws = XLSX.utils.aoa_to_sheet([titulos]);
  // WhatsApp como texto, para o Excel não mostrar 3,2E+10 nem cortar dígitos.
  const colZap = COLUNAS.findIndex((c) => c.campo === "whatsapp");
  for (let r = 1; r <= LINHAS_FORMATADAS; r++) ws[XLSX.utils.encode_cell({ r, c: colZap })] = { t: "s", v: "", z: "@" };
  ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: LINHAS_FORMATADAS, c: titulos.length - 1 } });
  ws["!cols"] = COLUNAS.map((c) => ({ wch: c.largura }));

  const vendedores = ctx.vendedores.map((v) => v.nome);
  const total = Math.max(ctx.etapas.length, ctx.produtos.length, vendedores.length);
  const opcoes = XLSX.utils.aoa_to_sheet([
    ["Etapas", "Produtos", "Vendedores", "", "Como preencher"],
    ...Array.from({ length: Math.max(total, 6) }, (_, i) => [
      ctx.etapas[i]?.nome ?? "",
      ctx.produtos[i] ?? "",
      vendedores[i] ?? "",
      "",
      [
        "Preencha a aba Leads, uma linha por lead. Só o Nome é obrigatório.",
        "Etapa, Produto e Vendedor: copie o nome igual ao desta aba.",
        "WhatsApp: com DDD, ex.: (31) 99999-9999.",
        "Quem indicou: preencha só quando houver indicação externa.",
        "Motivo cancelamento: obrigatório quando a etapa for de cancelamento.",
        `Até ${MAX_LINHAS} leads por arquivo. Antes de gravar, você confere tudo na tela.`,
      ][i] ?? "",
    ]),
  ]);
  opcoes["!cols"] = [{ wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 3 }, { wch: 75 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Leads");
  XLSX.utils.book_append_sheet(wb, opcoes, "Opções");
  return XLSX.write(wb, { type: "array", bookType: "xlsx", compression: true });
}
