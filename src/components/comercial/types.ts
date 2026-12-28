export type EtapaTipo = "aberta" | "ganho" | "perdido";
/** Pergunta feita ao mover um lead para a etapa. */
export type EtapaAcao = "contato" | "reuniao" | "proposta" | "aguardando";

/** Lembrete automático ao cliente enquanto a proposta espera resposta. */
export interface LembreteCliente {
  lead_id: string;
  cada_dias: number;
  canais: ("email" | "whatsapp")[];
  email: string | null;
  telefone: string | null;
  max_envios: number;
  proximo_em: string;
  enviados: number;
  ativo: boolean;
  ultimo_erro: string | null;
  encerrado_motivo: string | null;
}

export interface ComercialFunil {
  id: string;
  nome: string;
  slug: string;
  descricao: string | null;
  produtos: string[];
  ativo: boolean;
  /** Formulário sugerido ao fechar o negócio. */
  formulario_id?: string | null;
}

export interface ComercialEtapa {
  id: string;
  funil_id: string;
  nome: string;
  cor: string;
  ordem: number;
  tipo: EtapaTipo;
  acao?: EtapaAcao | null;
}

export interface ComercialVendedor {
  id: string;
  nome: string;
  codigo: string;
  whatsapp: string | null;
  email: string | null;
  ativo: boolean;
  /** Usuário do sistema que é este vendedor (para "ver só os próprios leads"). */
  profile_id?: string | null;
}

export interface ComercialLead {
  id: string;
  funil_id: string;
  etapa_id: string;
  vendedor_id: string | null;
  nome: string;
  associacao: string | null;
  cargo: string | null;
  whatsapp: string | null;
  indicacao_externa: boolean;
  indicador_nome: string | null;
  produto: string | null;
  observacoes: string | null;
  motivo_perda: string | null;
  origem: "interno" | "qrcode";
  etapa_alterada_em: string;
  created_at: string;
  /** Cadeia gravada no registro (equipe de origem nos relatórios). */
  lider_id?: string | null;
  gerente_id?: string | null;
  arquivado_em?: string | null;
  proximo_contato_em?: string | null;
  reuniao_em?: string | null;
}

/** Nível do usuário no Comercial (calculado no banco: comercial_nivel). */
export type ComercialNivel = "admin" | "gerente" | "lider" | "direto" | "nenhum";

export interface ComercialAcesso {
  nivel: ComercialNivel;
  profile_id: string | null;
  vendedor_id: string | null;
  equipe: string | null;
  lider: string | null;
  gerente: string | null;
  vendedores_editaveis: string[];
  vendedores_visiveis: string[];
}

export type CotacaoStatus = "rascunho" | "enviada" | "aprovada" | "recusada" | "emitida" | "cancelamento_solicitado" | "cancelada";

export interface ComercialCotacao {
  id: string;
  numero: number;
  lead_id: string;
  vendedor_id: string | null;
  lider_id: string | null;
  gerente_id: string | null;
  produto: string | null;
  descricao: string | null;
  valor: number;
  status: CotacaoStatus;
  status_anterior: CotacaoStatus | null;
  motivo_cancelamento: string | null;
  cancelamento_solicitado_em: string | null;
  cancelada_em: string | null;
  emitida_em: string | null;
  arquivado_em: string | null;
  created_at: string;
  updated_at: string;
  // Proposta e contrato (Uon1 Sign)
  template_id?: string | null;
  termos?: Record<string, string> | null;
  cliente_email?: string | null;
  cliente_telefone?: string | null;
  proposta_token?: string | null;
  proposta_enviada_em?: string | null;
  proposta_canais?: string[] | null;
  validade_ate?: string | null;
  proposta_vista_em?: string | null;
  aceite_em?: string | null;
  aceite_canal?: string | null;
  aceite_contato?: string | null;
  contrato_id?: string | null;
  recusada_em?: string | null;
  motivo_recusa?: string | null;
}

/** Produto → modelo de contrato + tabela de preços (valores padrão dos campos comerciais). */
export interface ProdutoContrato {
  produto: string;
  template_id: string | null;
  valores: Record<string, string>;
  /** Preço mínimo por campo de valor: o vendedor não grava abaixo disso. */
  minimos?: Record<string, string>;
  travados: string[];
  ativo: boolean;
}

export const STATUS_COTACAO: Record<CotacaoStatus, { label: string; classe: string }> = {
  rascunho: { label: "Rascunho", classe: "bg-slate-500/10 text-slate-600" },
  enviada: { label: "Enviada", classe: "bg-blue-500/10 text-blue-600" },
  aprovada: { label: "Aprovada", classe: "bg-violet-500/10 text-violet-600" },
  recusada: { label: "Recusada", classe: "bg-red-500/10 text-red-600" },
  emitida: { label: "Emitida", classe: "bg-green-500/10 text-green-700" },
  cancelamento_solicitado: { label: "Cancelamento solicitado", classe: "bg-amber-500/10 text-amber-700" },
  cancelada: { label: "Cancelada", classe: "bg-destructive/10 text-destructive" },
};

/**
 * Situação da cotação para exibir. Quando o produto tem contrato vinculado o
 * status é automático, então o rótulo conta em que ponto do fluxo ela está.
 * `contratoStatus` (opcional) é o status do contrato no Uon1 Sign.
 */
export function situacaoCotacao(
  c: Pick<ComercialCotacao, "status"> &
    Partial<Pick<ComercialCotacao, "template_id" | "proposta_token" | "proposta_vista_em" | "validade_ate" | "aceite_em" | "contrato_id">>,
  contratoStatus?: string | null,
): { label: string; classe: string } {
  const base = STATUS_COTACAO[c.status];
  if (!c.template_id && !c.proposta_token) return base;
  switch (c.status) {
    case "rascunho":
      return { label: "Não enviada", classe: base.classe };
    case "enviada":
      if (!c.aceite_em && c.validade_ate && new Date(c.validade_ate).getTime() < Date.now())
        return { label: "Vencida sem resposta", classe: "bg-amber-500/10 text-amber-700" };
      return { label: c.proposta_vista_em ? "Aberta pelo cliente" : "Enviada", classe: base.classe };
    case "aprovada":
      if (contratoStatus === "parcialmente_assinado") return { label: "Cliente assinou · falta a contratada", classe: base.classe };
      if (contratoStatus === "assinado_processando") return { label: "Assinada · finalizando", classe: STATUS_COTACAO.emitida.classe };
      if (contratoStatus === "expirado") return { label: "Aceita · contrato venceu sem assinatura", classe: "bg-amber-500/10 text-amber-700" };
      if (contratoStatus === "cancelado") return { label: "Aceita · contrato cancelado", classe: "bg-amber-500/10 text-amber-700" };
      return { label: c.contrato_id ? "Aceita · contrato em assinatura" : "Aceita · aguardando dados do cliente", classe: base.classe };
    case "recusada":
      return { label: "Recusada pelo cliente", classe: base.classe };
    case "emitida":
      return { label: "Contrato assinado", classe: base.classe };
    default:
      return base;
  }
}

/** Status em que Direto/Líder não alteram mais a cotação. */
export const COTACAO_TRAVADA: CotacaoStatus[] = ["aprovada", "emitida", "cancelada", "cancelamento_solicitado"];

export const NIVEL_LABEL: Record<ComercialNivel, string> = {
  admin: "Administrador",
  gerente: "Gerente",
  lider: "Líder",
  direto: "Vendedor",
  nenhum: "Sem acesso",
};

export const PRODUTOS_PADRAO = ["PPR", "Assistência 24 horas", "Gestão de Sinistros", "Gestão completa"];

export const ETAPAS_PADRAO: Omit<ComercialEtapa, "id" | "funil_id">[] = [
  { nome: "Aberto", cor: "#64748b", ordem: 1, tipo: "aberta" },
  { nome: "Contato feito", cor: "#3b82f6", ordem: 2, tipo: "aberta", acao: "contato" },
  { nome: "Reunião agendada", cor: "#8b5cf6", ordem: 3, tipo: "aberta", acao: "reuniao" },
  { nome: "Pendente enviar proposta", cor: "#f59e0b", ordem: 4, tipo: "aberta", acao: "proposta" },
  { nome: "Proposta enviada", cor: "#FF5515", ordem: 5, tipo: "aberta", acao: "aguardando" },
  { nome: "Fechada", cor: "#16a34a", ordem: 6, tipo: "ganho" },
  { nome: "Cancelado", cor: "#dc2626", ordem: 7, tipo: "perdido" },
];
