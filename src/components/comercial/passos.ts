import { endOfDay, format, isSameDay } from "date-fns";
import type { ComercialEtapa, ComercialLead } from "./types";

export type PassoTipo = "contato" | "reuniao" | "proposta" | "aguardando" | "perdido";
/** "formulario" e "lembrete_cliente" são gravados pelo servidor no envio; não perguntam nada ao mover. */
export type RegistroTipo = PassoTipo | "formulario" | "lembrete_cliente";

/** O que a tela pergunta ao mover um lead para a etapa (null = só move). */
export const passoDaEtapa = (e: Pick<ComercialEtapa, "tipo" | "acao"> | null | undefined): PassoTipo | null =>
  !e ? null : e.tipo === "perdido" ? "perdido" : e.tipo === "aberta" ? (e.acao ?? null) : null;

export interface DadosPasso {
  com_quem?: string;
  positivo?: boolean;
  followup_em?: string;
  observacao?: string;
  reuniao_em?: string;
  local?: string;
  /** Passo da proposta: gerar na hora ou só lembrar. */
  escolha?: "gerar" | "lembrar";
  motivo?: string;
  administradora?: string;
  contato_feito?: boolean;
  ofereceu_produtos?: boolean;
  produtos?: string[];
  no_prazo?: boolean;
  formulario?: string;
  canais?: ("email" | "whatsapp")[];
  /** Lembrete ao cliente. */
  lembrar?: boolean;
  cada_dias?: number;
  max_envios?: number;
  email?: string;
  telefone?: string;
  envio?: number;
}

export interface LeadPasso {
  id: string;
  tipo: RegistroTipo;
  dados: DadosPasso;
  user_id: string;
  created_at: string;
}

export const MOTIVOS_PERDA = [
  "Perdeu o interesse",
  "Fechou com outra administradora",
  "Preço",
  "Sem retorno do cliente",
  "Outro motivo",
] as const;
export const MOTIVO_CONCORRENTE = MOTIVOS_PERDA[1];
export const MOTIVO_OUTRO = MOTIVOS_PERDA[4];

const dataHora = (iso?: string) => (iso ? format(new Date(iso), "dd/MM/yyyy 'às' HH:mm") : "");
const simNao = (rotulo: string, v?: boolean) => (v === undefined ? null : `${rotulo}: ${v ? "sim" : "não"}`);

/** Texto do motivo gravado no lead (aparece no card e na exportação). */
export function textoMotivo(d: DadosPasso): string {
  const base = d.motivo === MOTIVO_OUTRO ? "" : (d.motivo ?? "");
  const comQuem = d.motivo === MOTIVO_CONCORRENTE && d.administradora?.trim() ? ` (${d.administradora.trim()})` : "";
  return [base + comQuem, d.observacao?.trim()].filter(Boolean).join(": ");
}

export const textoCanais = (c: DadosPasso["canais"]) => (c ?? []).map((x) => (x === "email" ? "e-mail" : "WhatsApp")).join(" e ");

/** Linhas para o histórico do lead. */
export function resumoPasso(p: Pick<LeadPasso, "tipo" | "dados">): { titulo: string; detalhes: string[] } {
  const d = p.dados;
  const limpar = (l: (string | null | undefined | false)[]) => l.filter(Boolean) as string[];
  switch (p.tipo) {
    case "contato":
      return {
        titulo: `Contato com ${d.com_quem || "—"}: ${d.positivo ? "positivo" : "não positivo"}`,
        detalhes: limpar([d.followup_em && `Follow-up em ${dataHora(d.followup_em)}`, d.observacao]),
      };
    case "reuniao":
      return { titulo: `Reunião marcada para ${dataHora(d.reuniao_em)}`, detalhes: limpar([d.local, d.observacao]) };
    case "proposta":
      return { titulo: d.escolha === "gerar" ? "Proposta em preparação" : "Lembrete diário para enviar a proposta", detalhes: [] };
    case "formulario":
      return {
        titulo: "Boas-vindas enviadas ao cliente",
        detalhes: limpar([d.formulario, `Por ${textoCanais(d.canais)}`]),
      };
    case "aguardando":
      return d.lembrar
        ? { titulo: `Lembrar o cliente a cada ${d.cada_dias} dias`, detalhes: [`Por ${textoCanais(d.canais)}, até ${d.max_envios} vezes`] }
        : { titulo: "Proposta enviada, sem lembrete ao cliente", detalhes: [] };
    case "lembrete_cliente":
      return { titulo: `Lembrete ${d.envio} de ${d.max_envios} enviado ao cliente`, detalhes: [`Por ${textoCanais(d.canais)}`] };
    case "perdido":
      return {
        titulo: `Cancelado: ${textoMotivo(d)}`,
        detalhes: limpar([
          simNao("Contato feito com o cliente", d.contato_feito),
          simNao("Ofereceu os produtos", d.ofereceu_produtos) && `${simNao("Ofereceu os produtos", d.ofereceu_produtos)}${d.produtos?.length ? ` (${d.produtos.join(", ")})` : ""}`,
          simNao("Atendido dentro do prazo", d.no_prazo),
        ]),
      };
  }
}

export interface TarefasDoDia {
  propostas: ComercialLead[];
  followups: ComercialLead[];
  reunioes: ComercialLead[];
}

export function tarefasDoDia(leads: ComercialLead[], etapas: ComercialEtapa[], agora = new Date()): TarefasDoDia {
  const etapa = new Map(etapas.map((e) => [e.id, e]));
  const vivos = leads.filter((l) => !l.arquivado_em && etapa.get(l.etapa_id)?.tipo === "aberta");
  const porData = (campo: "proximo_contato_em" | "reuniao_em") => (a: ComercialLead, b: ComercialLead) => +new Date(a[campo]!) - +new Date(b[campo]!);
  return {
    propostas: vivos
      .filter((l) => etapa.get(l.etapa_id)?.acao === "proposta")
      .sort((a, b) => +new Date(a.etapa_alterada_em) - +new Date(b.etapa_alterada_em)),
    followups: vivos.filter((l) => l.proximo_contato_em && new Date(l.proximo_contato_em) <= endOfDay(agora)).sort(porData("proximo_contato_em")),
    reunioes: vivos
      .filter((l) => etapa.get(l.etapa_id)?.acao === "reuniao" && l.reuniao_em && isSameDay(new Date(l.reuniao_em), agora))
      .sort(porData("reuniao_em")),
  };
}
