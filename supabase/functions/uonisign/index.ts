// Uon1 Sign v2 — geração e assinatura de contratos (spec v2.1, 14/11/2026).
// Uma função só, com ações:
//   internas (JWT do usuário): criar, registrar_pdf, enviar, reenviar,
//     corrigir_contato, cancelar, url
//   públicas (token do signatário): pub_abrir, pub_solicitar_codigo,
//     pub_assinar, pub_recusar
//   rotina (cron horário): processar — lembretes, expiração, lacre, alertas
// Toda escrita do fluxo 2 passa por aqui (service role) e grava a trilha em
// contrato_historico (imutável).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import {
  CAMPOS_PADRAO,
  CampoModelo,
  ContratadaModelo,
  Dados,
  SignatarioContratada,
  campoComercial,
  cpfValido,
  derivarContrato,
  emailValido,
  formatarMoeda,
  mascarar,
  mascararEmail,
  mascararTelefone,
  pendenciasDoModelo,
  renderizarContrato,
  soDigitos,
  validarDados,
} from "./modelo.ts";
import {
  LinhaRelatorio,
  anexarRelatorio,
  deBase64,
  enviarEmail,
  enviarWhatsApp,
  layoutEmail,
  linkAssinatura,
  linkFormulario,
  motivoWhatsApp,
  linkProposta,
  paraBase64,
  sha256Hex,
} from "./servicos.ts";
import {
  CacheMensagens,
  BOTAO_PADRAO,
  PARAMETROS_PADRAO,
  Valores,
  configWhatsApp,
  criarTemplatesPadrao,
  listarTemplatesMeta,
  novoCache,
  preencher,
  templateEmail,
} from "./mensagens.ts";
import type { TemplateWa } from "./servicos.ts";
import {
  encerrarDocumento,
  garantirDocumento,
  gerarCodigo,
  registrarEvento,
  registrarVersao,
  selarPdf,
  seloConfigurado,
  urlValidacao,
} from "../_shared/uon1-trust-nucleo.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BUCKET = "uonisign";
const DIA = 24 * 60 * 60 * 1000;
const CODIGO_VALIDADE_MIN = 10; // RN21
const CODIGO_MAX_TENTATIVAS = 5;
const CODIGO_MAX_POR_HORA = 5;
const BLOQUEIO_MIN = 15;
const REENVIOS_POR_DIA = 3; // RN19
const ALERTA_LACRE_MIN = 60;
const STATUS_ATIVOS = ["aguardando_assinatura", "parcialmente_assinado"];

class Erro extends Error {
  constructor(public status: number, msg: string) {
    super(msg);
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

interface Ctx {
  db: SupabaseClient;
  req: Request;
  ip: string | null;
  ua: string | null;
  uid: string | null;
  msg: CacheMensagens;
}

// ---------------------------------------------------------------------------
// Auxiliares
// ---------------------------------------------------------------------------
function ipDe(req: Request): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip");
}

async function evento(
  c: Ctx,
  contratoId: string,
  acao: string,
  descricao: string,
  extra: { assinatura_id?: string | null; canal?: string | null; dados?: unknown; sistema?: boolean } = {},
) {
  const { error } = await c.db.from("contrato_historico").insert({
    contrato_id: contratoId,
    acao,
    descricao,
    assinatura_id: extra.assinatura_id ?? null,
    canal: extra.canal ?? null,
    dados: extra.dados ?? null,
    user_id: extra.sistema ? null : c.uid,
    ip: extra.sistema ? null : c.ip,
    user_agent: extra.sistema ? null : c.ua,
  });
  if (error) console.error("[uonisign] falha ao gravar evento", acao, error.message);
}

async function nivel(c: Ctx): Promise<string> {
  if (!c.uid) return "nenhum";
  const { data } = await c.db.rpc("uonisign_nivel", { _uid: c.uid });
  return (data as string) ?? "nenhum";
}

async function podeVer(c: Ctx, owner: string): Promise<boolean> {
  const { data } = await c.db.rpc("uonisign_pode_ver", { _uid: c.uid, _owner: owner });
  return Boolean(data);
}

async function carregarContrato(c: Ctx, id: string): Promise<Row> {
  const { data, error } = await c.db.from("contratos").select("*").eq("id", id).maybeSingle();
  if (error) throw new Erro(500, error.message);
  if (!data || data.fluxo_versao < 2) throw new Erro(404, "Contrato não encontrado");
  return data;
}

async function contratoVisivel(c: Ctx, id: string): Promise<Row> {
  const k = await carregarContrato(c, id);
  if (!(await podeVer(c, k.created_by))) throw new Erro(404, "Contrato não encontrado"); // US09
  return k;
}

async function signatarios(c: Ctx, contratoId: string): Promise<Row[]> {
  const { data, error } = await c.db
    .from("contrato_assinaturas")
    .select("*")
    .eq("contrato_id", contratoId)
    .order("ordem", { ascending: true });
  if (error) throw new Erro(500, error.message);
  return data ?? [];
}

async function modeloDoContrato(c: Ctx, k: Row): Promise<Row> {
  const { data } = await c.db.from("contrato_templates").select("*").eq("id", k.template_id).maybeSingle();
  if (!data) throw new Erro(400, "Modelo do contrato não encontrado");
  return data;
}

async function remetente(c: Ctx, ownerId: string): Promise<string> {
  const { data } = await c.db.from("resend_config").select("from_name, from_email").eq("user_id", ownerId).maybeSingle();
  if (data?.from_email) return `${data.from_name || "Contratos"} <${data.from_email}>`;
  return Deno.env.get("UONISIGN_EMAIL_FROM") || "Contratos <vangard@uon1.com.br>";
}

async function emailDoUsuario(c: Ctx, uid: string): Promise<{ email: string | null; nome: string | null }> {
  const { data } = await c.db.from("profiles").select("email, nome").eq("id", uid).maybeSingle();
  return { email: data?.email ?? null, nome: data?.nome ?? null };
}

async function emailsAdmins(c: Ctx): Promise<string[]> {
  const { data: papeis } = await c.db.from("user_roles").select("user_id").in("role", ["admin", "superintendente"]);
  const ids = [...new Set((papeis ?? []).map((p: Row) => p.user_id))];
  // Administradores Uon1 Sign por cargo/usuário
  const { data: flags } = await c.db
    .from("user_menu_permissions")
    .select("user_id")
    .eq("menu_item", "contratos:admin")
    .eq("pode_visualizar", true);
  (flags ?? []).forEach((f: Row) => ids.push(f.user_id));
  if (!ids.length) return [];
  const { data } = await c.db.from("profiles").select("email").in("id", [...new Set(ids)]).eq("ativo", true);
  return (data ?? []).map((p: Row) => p.email).filter(Boolean);
}

async function alertarAdmins(c: Ctx, k: Row, assunto: string, texto: string) {
  const para = await emailsAdmins(c);
  if (!para.length) return;
  await enviarEmail({
    from: await remetente(c, k.created_by),
    para,
    assunto: `[Uon1 Sign] ${assunto} — ${k.numero}`,
    html: layoutEmail({ titulo: assunto, paragrafos: [esc(texto), `Contrato <strong>${esc(k.numero)}</strong> — ${esc(k.titulo)}`] }),
  });
}

const esc = (s: string) =>
  (s ?? "").toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const papelRotulo = (tipo: string) => (tipo === "contratada" ? "Contratada" : tipo === "contratante" ? "Contratante" : tipo);

async function baixar(c: Ctx, path: string): Promise<Uint8Array> {
  const { data, error } = await c.db.storage.from(BUCKET).download(path);
  if (error || !data) throw new Erro(500, "Documento indisponível");
  return new Uint8Array(await data.arrayBuffer());
}

async function urlAssinada(c: Ctx, path: string, segundos = 300, nomeArquivo?: string): Promise<string> {
  const { data, error } = await c.db.storage
    .from(BUCKET)
    .createSignedUrl(path, segundos, nomeArquivo ? { download: nomeArquivo } : undefined);
  if (error || !data) throw new Erro(500, "Não foi possível gerar o link do documento");
  return data.signedUrl;
}

/** RN24: o PDF guardado tem de bater com o hash registrado na geração. */
async function integridadeOk(c: Ctx, k: Row): Promise<boolean> {
  if (!k.pdf_original_path || !k.hash_original) return false;
  try {
    const bytes = await baixar(c, k.pdf_original_path);
    return (await sha256Hex(bytes)) === k.hash_original;
  } catch {
    return false;
  }
}

async function falhaIntegridade(c: Ctx, k: Row, assinaturaId: string | null) {
  await evento(c, k.id, "integridade_falhou", "O PDF armazenado não confere com o hash registrado na geração. Assinatura bloqueada.", {
    assinatura_id: assinaturaId,
  });
  await alertarAdmins(c, k, "Documento com integridade divergente", "O hash do PDF armazenado não confere com o registrado na geração. A assinatura foi bloqueada.");
}

// ---------------------------------------------------------------------------
// Uon1 Trust — registro de autenticidade (falha aqui não trava a assinatura;
// fica registrada na trilha do contrato para nova tentativa/ação do admin)
// ---------------------------------------------------------------------------
const EMISSOR = Deno.env.get("UON1TRUST_EMISSOR_PADRAO") || "vangard";

async function trustDocumento(c: Ctx, k: Row): Promise<string> {
  if (k.trust_documento_id) return k.trust_documento_id;
  let codigo = k.trust_codigo as string | null;
  if (!codigo) {
    codigo = gerarCodigo();
    await c.db.from("contratos").update({ trust_codigo: codigo }).eq("id", k.id);
  }
  const { data: t } = await c.db.from("contrato_templates").select("titulo").eq("id", k.template_id).maybeSingle();
  const docId = await garantirDocumento(c.db, {
    codigo,
    emissor: EMISSOR,
    origem: "uonisign",
    origem_id: k.id,
    tipo: "contrato",
    titulo_publico: `Contrato nº ${k.numero}${t?.titulo ? ` — ${t.titulo}` : ""}`,
    ator_id: c.uid,
  });
  await c.db.from("contratos").update({ trust_documento_id: docId, trust_codigo: codigo }).eq("id", k.id);
  k.trust_documento_id = docId;
  k.trust_codigo = codigo;
  return docId;
}

async function trustSeguro(c: Ctx, k: Row, rotulo: string, fn: (docId: string) => Promise<unknown>) {
  try {
    await fn(await trustDocumento(c, k));
  } catch (e) {
    await evento(c, k.id, "trust_falhou", `Uon1 Trust (${rotulo}): ${String((e as Error)?.message ?? e).slice(0, 300)}`, { sistema: true });
  }
}

// ---------------------------------------------------------------------------
// Textos: template do sistema (se houver) ou padrão
// ---------------------------------------------------------------------------
async function emailDe(
  c: Ctx,
  tipo: TemplateWa,
  v: Valores,
  padrao: { assunto: string; html: string },
  botao?: { texto: string; url: string },
): Promise<{ assunto: string; html: string }> {
  const t = await templateEmail(c.db, c.msg, tipo);
  if (!t) return padrao;
  const corpo = preencher(t.corpo, v, true);
  const assunto = preencher(t.assunto, v, false).trim() || padrao.assunto;
  if (/<html/i.test(corpo)) return { assunto, html: corpo };
  const precisaCodigo = tipo === "codigo" && v.codigo && !corpo.includes(String(v.codigo));
  const precisaBotao = botao && !corpo.includes(botao.url);
  return {
    assunto,
    html: layoutEmail({
      titulo: assunto,
      paragrafos: [],
      htmlLivre: corpo,
      destaque: precisaCodigo ? String(v.codigo) : undefined,
      botao: precisaBotao ? botao : undefined,
    }),
  };
}

async function waDe(c: Ctx, telefone: string | null | undefined, tipo: TemplateWa, v: Valores) {
  const cfg = await configWhatsApp(c.db, c.msg);
  const m = cfg?.mensagens?.[tipo];
  const chaves = m?.parametros?.length ? m.parametros : PARAMETROS_PADRAO[tipo];
  const chaveBotao = m?.botao === undefined ? BOTAO_PADRAO[tipo] : m.botao;
  return enviarWhatsApp(telefone, tipo, chaves.map((k) => String(v[k] ?? "")), {
    template: m?.template,
    idioma: cfg?.idioma,
    botaoUrl: chaveBotao ? String(v[chaveBotao] ?? "") || null : null,
  });
}

const valoresBase = (k: Row, s: Row | null, extra: Valores = {}): Valores => ({
  nome: s?.nome ?? "",
  contrato: k.titulo,
  numero: k.numero,
  link: s?.link_token ? linkAssinatura(s.link_token) : "",
  token: s?.link_token ?? "",
  caminho: s?.link_token ? `assinar/${s.link_token}` : "",
  prazo: s?.link_expires_at ? new Date(s.link_expires_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "",
  url_validacao: k.trust_codigo ? urlValidacao(k.trust_codigo) : "",
  codigo_verificacao: k.trust_codigo ?? "",
  // quem envia: a Contratada do modelo (ex.: Vangard Gestora)
  empresa: k.contratada_nome || "Vangard Gestora",
  ...extra,
});

// ---------------------------------------------------------------------------
// Mensagens aos signatários
// ---------------------------------------------------------------------------
async function enviarConvite(c: Ctx, k: Row, s: Row, motivo: "convite" | "reenvio" | "lembrete", diasAguardando = 0) {
  const link = linkAssinatura(s.link_token);
  const from = await remetente(c, k.created_by);
  const lembrete = motivo === "lembrete";
  const prazo = s.link_expires_at
    ? new Date(s.link_expires_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : null;
  const v = valoresBase(k, s, { dias: String(diasAguardando) });
  const conteudo = await emailDe(
    c,
    lembrete ? "lembrete" : "convite",
    v,
    {
      assunto: lembrete ? `Lembrete: assine o contrato ${k.numero}` : `Contrato para assinatura: ${k.titulo}`,
      html: layoutEmail({
        titulo: lembrete ? "Seu contrato ainda aguarda assinatura" : "Você recebeu um contrato para assinar",
        paragrafos: [
          `Olá, ${esc(s.nome)}.`,
          lembrete
            ? `O contrato <strong>${esc(k.titulo)}</strong> (nº ${esc(k.numero)}) foi enviado há ${diasAguardando} dia(s) e ainda aguarda a sua assinatura.`
            : `O contrato <strong>${esc(k.titulo)}</strong> (nº ${esc(k.numero)}) está pronto para a sua assinatura.`,
          `Para assinar, abra o link, leia o documento e confirme com o código que enviaremos a você.${prazo ? ` O link vale até <strong>${prazo}</strong>.` : ""}`,
        ],
        botao: { texto: "Revisar e assinar", url: link },
      }),
    },
    { texto: "Revisar e assinar", url: link },
  );
  const mail = await enviarEmail({ from, para: s.email, assunto: conteudo.assunto, html: conteudo.html });
  await evento(
    c,
    k.id,
    mail.ok ? (motivo === "convite" ? "convite_enviado" : motivo === "reenvio" ? "convite_reenviado" : "lembrete_enviado") : "envio_falhou",
    mail.ok ? `${lembrete ? "Lembrete" : "Convite"} enviado por e-mail para ${s.email}` : `Falha no e-mail para ${s.email}: ${mail.erro}`,
    { assinatura_id: s.id, canal: "email", sistema: motivo === "lembrete" },
  );
  let whatsappOk: boolean | null = null;
  if ((s.canais ?? []).includes("whatsapp") && s.telefone) {
    const wa = await waDe(c, s.telefone, lembrete ? "lembrete" : "convite", v);
    whatsappOk = wa.ok;
    await evento(
      c,
      k.id,
      wa.ok ? (motivo === "convite" ? "convite_enviado" : motivo === "reenvio" ? "convite_reenviado" : "lembrete_enviado") : "whatsapp_falhou",
      wa.ok ? `${lembrete ? "Lembrete" : "Convite"} enviado por WhatsApp para ${mascararTelefone(s.telefone)}` : `Falha no WhatsApp: ${wa.erro}`,
      { assinatura_id: s.id, canal: "whatsapp", sistema: motivo === "lembrete" },
    );
  }
  return { email: mail.ok, erroEmail: mail.erro, whatsapp: whatsappOk };
}

async function enviarCopia(c: Ctx, k: Row, s: Row | null, pdf: Uint8Array, destino?: { email: string; nome: string }) {
  const from = await remetente(c, k.created_by);
  const para = destino?.email ?? s?.email;
  const nome = destino?.nome ?? s?.nome ?? "";
  if (!para) return;
  const conteudo = await emailDe(
    c,
    "concluido",
    valoresBase(k, s, { nome }),
    {
      assunto: `Contrato assinado: ${k.titulo}`,
      html: layoutEmail({
        titulo: "Contrato assinado por todas as partes",
        paragrafos: [
          `Olá, ${esc(nome)}.`,
          `O contrato <strong>${esc(k.titulo)}</strong> (nº ${esc(k.numero)}) foi assinado por todos os signatários. A cópia final, com o relatório de assinaturas, segue anexa.`,
        ],
        botao: s ? { texto: "Ver o contrato", url: linkAssinatura(s.link_token) } : undefined,
      }),
    },
  );
  const mail = await enviarEmail({
    from,
    para,
    assunto: conteudo.assunto,
    html: conteudo.html,
    anexos: [{ filename: `${k.numero}.pdf`, content: paraBase64(pdf) }],
  });
  await evento(c, k.id, mail.ok ? "copia_enviada" : "envio_falhou", mail.ok ? `Cópia assinada enviada para ${para}` : `Falha ao enviar cópia para ${para}: ${mail.erro}`, {
    assinatura_id: s?.id ?? null,
    canal: "email",
    sistema: true,
  });
  if (s && (s.canais ?? []).includes("whatsapp") && s.telefone) {
    const wa = await waDe(c, s.telefone, "concluido", valoresBase(k, s));
    await evento(c, k.id, wa.ok ? "copia_enviada" : "whatsapp_falhou", wa.ok ? `Cópia assinada enviada por WhatsApp` : `Falha no WhatsApp: ${wa.erro}`, {
      assinatura_id: s.id,
      canal: "whatsapp",
      sistema: true,
    });
  }
}

async function avisarSignatarios(c: Ctx, k: Row, titulo: string, texto: string, apenasPendentes = true) {
  const from = await remetente(c, k.created_by);
  for (const s of await signatarios(c, k.id)) {
    if (apenasPendentes && (s.status !== "pendente" || !s.enviado_em)) continue;
    const v = valoresBase(k, s, { assunto: titulo, mensagem: texto.replace(/<[^>]+>/g, "") });
    const conteudo = await emailDe(c, "aviso", v, {
      assunto: `${titulo}: ${k.titulo}`,
      html: layoutEmail({ titulo, paragrafos: [`Olá, ${esc(s.nome)}.`, texto] }),
    });
    await enviarEmail({ from, para: s.email, assunto: conteudo.assunto, html: conteudo.html });
    if ((s.canais ?? []).includes("whatsapp") && s.telefone) {
      await waDe(c, s.telefone, "aviso", v);
    }
  }
}

async function avisarVendedor(c: Ctx, k: Row, titulo: string, texto: string, admins = false) {
  const v = await emailDoUsuario(c, k.created_by);
  const para = [v.email, ...(admins ? await emailsAdmins(c) : [])].filter(Boolean) as string[];
  if (!para.length) return;
  await enviarEmail({
    from: await remetente(c, k.created_by),
    para: [...new Set(para)],
    assunto: `[Uon1 Sign] ${titulo} — ${k.numero}`,
    html: layoutEmail({ titulo, paragrafos: [texto, `Contrato <strong>${esc(k.numero)}</strong> — ${esc(k.titulo)}`] }),
  });
}

// ---------------------------------------------------------------------------
// Ações internas
// ---------------------------------------------------------------------------
async function acaoCriar(c: Ctx, body: Row) {
  if ((await nivel(c)) === "nenhum") throw new Erro(403, "Sem acesso ao Uon1 Sign");
  const dados: Dados = {};
  for (const [k, v] of Object.entries(body.dados ?? {})) dados[k] = v == null ? "" : String(v).slice(0, 2000);

  let k: Row | null = null;
  if (body.contrato_id) {
    k = await carregarContrato(c, body.contrato_id);
    if (k.created_by !== c.uid) throw new Erro(403, "Só quem gerou o contrato pode editá-lo");
    if (k.status !== "rascunho") throw new Erro(409, "Contrato enviado não pode ser editado. Cancele e gere um novo."); // RN16
  }
  const templateId = k?.template_id ?? body.template_id;
  const { data: t } = await c.db.from("contrato_templates").select("*").eq("id", templateId).maybeSingle();
  if (!t || t.ativo === false || t.fluxo_versao < 2) throw new Erro(400, "Modelo indisponível");
  const campos: CampoModelo[] = Array.isArray(t.campos) && t.campos.length ? t.campos : CAMPOS_PADRAO;

  const erros = validarDados(campos, dados);
  if (Object.keys(erros).length) return json({ erro: "Dados inválidos", erros }, 422);

  // Contrato preenchido pelo vendedor a partir de uma cotação do Comercial
  let cot: Row | null = null;
  if (!k && body.cotacao_id) {
    cot = await cotacaoDoUsuario(c, body.cotacao_id);
    if (["cancelada", "cancelamento_solicitado"].includes(cot.status)) throw new Erro(409, "Cotação cancelada não gera contrato");
    const existente = await contratoDaCotacao(c, cot);
    if (existente && !CONTRATO_ENCERRADO.includes(existente.status)) {
      throw new Erro(409, `Esta cotação já tem o contrato ${existente.numero}. Abra-o no Uon1 Sign.`);
    }
  }
  const r = await gravarContrato(c, t, campos, dados, k, k?.created_by ?? c.uid!, cot?.id ?? null);
  if (cot) await c.db.from("comercial_cotacoes").update({ contrato_id: r.contrato.id }).eq("id", cot.id);
  return json(r);
}

/** Grava o contrato (novo ou rascunho existente) e renderiza o texto com os dados. */
async function gravarContrato(c: Ctx, t: Row, campos: CampoModelo[], dados: Dados, k: Row | null, dono: string, cotacaoId: string | null) {
  const der = derivarContrato(campos, dados);
  // Vincula à associação cadastrada quando o CNPJ bater (facilita os filtros)
  let corretoraId: string | null = k?.corretora_id ?? null;
  if (!corretoraId && der.contratante_cnpj) {
    const { data: cor } = await c.db
      .from("corretoras")
      .select("id")
      .in("cnpj", [der.contratante_cnpj, soDigitos(der.contratante_cnpj)])
      .limit(1)
      .maybeSingle();
    corretoraId = cor?.id ?? null;
  }

  const base = {
    titulo: `${t.titulo} — ${der.contratante_nome ?? ""}`.slice(0, 200),
    template_id: t.id,
    template_versao: t.versao,
    fluxo_versao: 2,
    variaveis_preenchidas: dados,
    contratante_nome: der.contratante_nome,
    contratante_cnpj: der.contratante_cnpj,
    contratante_cpf: der.contratante_cpf,
    contratante_email: der.contratante_email,
    contratante_telefone: dados.Telefone_do_Responsavel ?? dados.Telefone ?? null,
    valor_contrato: der.valor_contrato,
    data_inicio: der.data_inicio,
    data_fim: der.data_fim,
    corretora_id: corretoraId,
    contratada_nome: t.contratada?.razao_social ?? null,
    contratada_documento: t.contratada?.cnpj ?? null,
    contratada_assinatura_automatica: false,
    auto_envio_email_assinatura: false,
    lembrete_dias: t.lembrete_dias ?? [3, 7, 12],
    lembrete_ativo: true,
    // PDF anterior descartado ao voltar e editar (US04)
    pdf_original_path: null,
    hash_original: null,
    // Código de verificação do Uon1 Trust: impresso (com QR) no rodapé do PDF
    trust_codigo: k?.trust_codigo ?? gerarCodigo(),
  };

  if (!k) {
    const { data: novo, error } = await c.db
      .from("contratos")
      // link_token do contrato é do fluxo 1 (link único); no fluxo 2 cada signatário tem o seu
      .insert({ ...base, conteudo_html: "<p></p>", status: "rascunho", created_by: dono, cotacao_id: cotacaoId, link_token: null, link_expires_at: null })
      .select("*")
      .single();
    if (error) throw new Erro(500, error.message);
    k = novo;
    await evento(c, k!.id, "criado", `Contrato gerado a partir do modelo "${t.titulo}" (versão ${t.versao})`);
  } else {
    if (k.hash_original) await evento(c, k.id, "pdf_descartado", "Voltou para editar: o PDF anterior foi descartado");
    await evento(c, k.id, "editado", "Dados do contrato alterados antes do envio");
  }

  const r = renderizarContrato(t.conteudo_html, campos, dados, {
    numero: k!.numero,
    dataEmissao: new Date().toISOString(),
    contratada: t.contratada as ContratadaModelo,
    signatarioContratada: t.signatario_contratada as SignatarioContratada,
  });
  const { data: atualizado, error: errUpd } = await c.db
    .from("contratos")
    .update({ ...base, conteudo_html: r.html })
    .eq("id", k!.id)
    .select("*")
    .single();
  if (errUpd) throw new Erro(500, errUpd.message);

  return {
    contrato: atualizado as Row,
    faltando: r.faltando,
    pendencias_modelo: pendenciasDoModelo(t.contratada ?? {}, t.signatario_contratada ?? {}, t.conteudo_html),
  };
}

async function acaoRegistrarPdf(c: Ctx, body: Row) {
  const k = await carregarContrato(c, body.contrato_id);
  if (k.created_by !== c.uid) throw new Erro(403, "Só quem gerou o contrato pode gerar o PDF");
  return json(await guardarPdf(c, k, String(body.pdf_base64 ?? "")));
}

async function guardarPdf(c: Ctx, k: Row, pdfBase64: string) {
  if (k.status !== "rascunho") throw new Erro(409, "O PDF de um contrato enviado não pode ser substituído");
  const bytes = deBase64(pdfBase64);
  if (bytes.length < 500 || bytes.length > 15 * 1024 * 1024) throw new Erro(400, "PDF inválido");
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Erro(400, "O arquivo não é um PDF");
  const hash = await sha256Hex(bytes);
  const path = `originais/${k.id}/${hash}.pdf`;
  const { error: upErr } = await c.db.storage.from(BUCKET).upload(path, bytes, { contentType: "application/pdf", upsert: false });
  if (upErr && !/exists|duplicate/i.test(upErr.message)) throw new Erro(500, "Falha ao guardar o PDF: " + upErr.message);
  const { error } = await c.db.from("contratos").update({ pdf_original_path: path, hash_original: hash }).eq("id", k.id);
  if (error) throw new Erro(500, error.message);
  await evento(c, k.id, "pdf_gerado", "PDF gerado para conferência", { dados: { hash, bytes: bytes.length } });
  return { hash, url: await urlAssinada(c, path, 900) };
}

async function acaoEnviar(c: Ctx, body: Row) {
  const k = await carregarContrato(c, body.contrato_id);
  if (k.created_by !== c.uid) throw new Erro(403, "Só quem gerou o contrato pode enviá-lo");
  const r = await abrirAssinatura(c, k, { email: body.email, telefone: body.telefone, whatsapp: Boolean(body.whatsapp) }, false);
  return json({ ok: true, whatsapp: r.whatsapp });
}

/** Cria os signatários, envia o convite ao Contratante e coloca o contrato em
 *  assinatura. `tolerarFalha`: o cliente está na página e vai assinar agora, então
 *  uma falha no e-mail do convite não desfaz o envio. */
async function abrirAssinatura(
  c: Ctx,
  k: Row,
  contato: { email?: string | null; telefone?: string | null; whatsapp: boolean },
  tolerarFalha: boolean,
): Promise<{ whatsapp: boolean | null; token: string }> {
  if (k.status !== "rascunho") throw new Erro(409, "Contrato já enviado");
  if (!k.hash_original) throw new Erro(409, "Gere e confira o PDF antes de enviar");
  if (!(await integridadeOk(c, k))) throw new Erro(409, "O PDF de conferência não confere. Volte e gere novamente.");

  const t = await modeloDoContrato(c, k);
  const sigK: SignatarioContratada = t.signatario_contratada ?? {};
  const pend = pendenciasDoModelo(t.contratada ?? {}, sigK, t.conteudo_html);
  if (pend.length) throw new Erro(409, `O modelo precisa ser configurado pelo administrador: ${pend.join(", ")}`);

  const dados: Dados = k.variaveis_preenchidas ?? {};
  const email = String(contato.email ?? dados.Email ?? "").trim().toLowerCase();
  const telefone = soDigitos(contato.telefone);
  const whatsapp = contato.whatsapp;
  if (!emailValido(email)) throw new Erro(422, "E-mail do signatário inválido");
  if (whatsapp && telefone.length !== 11) throw new Erro(422, "Celular com WhatsApp deve ter 11 dígitos (DDD + número)");
  const nome = (dados.Representante_Legal ?? "").trim();
  const cpf = dados.CPF ?? "";
  if (!nome || !cpfValido(cpf)) throw new Erro(422, "Representante legal e CPF do formulário são obrigatórios");

  const prazoDias = Number(t.prazo_assinatura_dias) || 15;
  const agora = new Date();
  const expira = new Date(agora.getTime() + prazoDias * DIA).toISOString();

  const { data: criados, error: errSig } = await c.db
    .from("contrato_assinaturas")
    .insert([
      {
        contrato_id: k.id,
        nome, // RN10: nome e CPF vêm do formulário
        cpf: mascarar("cpf", cpf),
        email,
        telefone: telefone || null,
        canais: whatsapp ? ["email", "whatsapp"] : ["email"],
        tipo: "contratante",
        ordem: 1,
        status: "pendente",
        enviado_em: agora.toISOString(),
        link_expires_at: expira,
      },
      {
        contrato_id: k.id,
        nome: sigK.nome, // RN11: pessoa fixa do modelo
        cpf: mascarar("cpf", sigK.cpf ?? ""),
        email: String(sigK.email).trim().toLowerCase(),
        telefone: soDigitos(sigK.telefone) || null,
        canais: (sigK.canais ?? ["email"]).includes("whatsapp") ? ["email", "whatsapp"] : ["email"],
        tipo: "contratada",
        ordem: 2,
        status: "pendente",
        // convite só depois da assinatura do Contratante (RN12)
      },
    ])
    .select("*");
  if (errSig) throw new Erro(500, errSig.message);
  const contratante = (criados ?? []).find((s: Row) => s.tipo === "contratante")!;

  const envio = await enviarConvite(c, k, contratante, "convite");
  if (!envio.email && !tolerarFalha) {
    // 7.3: falha no envio → o contrato não muda de status
    await c.db.from("contrato_assinaturas").delete().eq("contrato_id", k.id).eq("status", "pendente");
    throw new Erro(502, "Não foi possível enviar, tente novamente");
  }

  const { error } = await c.db
    .from("contratos")
    .update({ status: "aguardando_assinatura", enviado_em: agora.toISOString(), expira_em: expira, link_expires_at: expira })
    .eq("id", k.id);
  if (error) throw new Erro(500, error.message);
  await evento(c, k.id, "enviado", `Contrato enviado para assinatura. Prazo: ${prazoDias} dias.`);
  await trustSeguro(c, k, "registro do original", async (docId) => {
    await registrarVersao(c.db, docId, {
      tipo: "original",
      bytes: await baixar(c, k.pdf_original_path),
      bucket: BUCKET,
      path: k.pdf_original_path,
      descricao: "Contrato emitido e enviado para assinatura",
      ator_id: c.uid,
    });
  });
  return { whatsapp: envio.whatsapp, token: contratante.link_token };
}

async function reenviosHoje(c: Ctx, assinaturaId: string): Promise<number> {
  const inicio = new Date();
  inicio.setUTCHours(3, 0, 0, 0); // meia-noite de Brasília
  if (inicio.getTime() > Date.now()) inicio.setTime(inicio.getTime() - DIA);
  const { count } = await c.db
    .from("contrato_historico")
    .select("id", { count: "exact", head: true })
    .eq("assinatura_id", assinaturaId)
    .in("acao", ["reenvio_solicitado"])
    .gte("created_at", inicio.toISOString());
  return count ?? 0;
}

async function acaoReenviar(c: Ctx, body: Row) {
  const { data: s } = await c.db.from("contrato_assinaturas").select("*").eq("id", body.assinatura_id).maybeSingle();
  if (!s) throw new Erro(404, "Signatário não encontrado");
  const k = await contratoVisivel(c, s.contrato_id);
  const n = await nivel(c);
  if (n === "vendedor" && k.created_by !== c.uid) throw new Erro(403, "Só quem gerou o contrato pode reenviar");
  const tipo = body.tipo === "copia" ? "copia" : "convite";

  if ((await reenviosHoje(c, s.id)) >= REENVIOS_POR_DIA) throw new Erro(429, "Limite de 3 reenvios por dia para este signatário"); // RN19

  if (tipo === "convite") {
    if (!STATUS_ATIVOS.includes(k.status)) throw new Erro(409, "O contrato não está aguardando assinatura");
    if (s.status !== "pendente" || !s.enviado_em) throw new Erro(409, "Só é possível reenviar a quem está pendente e já recebeu o convite");
    await evento(c, k.id, "reenvio_solicitado", `Reenvio do convite solicitado para ${s.nome}`, { assinatura_id: s.id });
    const r = await enviarConvite(c, k, s, "reenvio");
    if (!r.email) throw new Erro(502, "Não foi possível enviar, tente novamente");
    return json({ ok: true });
  }
  if (k.status !== "assinado" || !k.pdf_final_path) throw new Erro(409, "A cópia assinada ainda não está disponível");
  await evento(c, k.id, "reenvio_solicitado", `Reenvio da cópia assinada solicitado para ${s.nome}`, { assinatura_id: s.id });
  await enviarCopia(c, k, s, await baixar(c, k.pdf_final_path));
  return json({ ok: true });
}

async function acaoCorrigirContato(c: Ctx, body: Row) {
  if ((await nivel(c)) !== "admin") throw new Erro(403, "Só o Administrador Uon1 Sign corrige contatos"); // RN19
  const { data: s } = await c.db.from("contrato_assinaturas").select("*").eq("id", body.assinatura_id).maybeSingle();
  if (!s) throw new Erro(404, "Signatário não encontrado");
  const k = await carregarContrato(c, s.contrato_id);
  if (!STATUS_ATIVOS.includes(k.status) || s.status !== "pendente") throw new Erro(409, "Só é possível corrigir signatário pendente de contrato em andamento");
  const motivo = String(body.motivo ?? "").trim();
  if (motivo.length < 5) throw new Erro(422, "Informe o motivo da correção");
  const email = body.email != null ? String(body.email).trim().toLowerCase() : s.email;
  const telefone = body.telefone != null ? soDigitos(body.telefone) : s.telefone;
  const whatsapp = body.whatsapp != null ? Boolean(body.whatsapp) : (s.canais ?? []).includes("whatsapp");
  if (!emailValido(email)) throw new Erro(422, "E-mail inválido");
  if (whatsapp && (telefone ?? "").length !== 11) throw new Erro(422, "Celular com WhatsApp deve ter 11 dígitos");
  const { data: novo, error } = await c.db
    .from("contrato_assinaturas")
    .update({ email, telefone: telefone || null, canais: whatsapp ? ["email", "whatsapp"] : ["email"], bloqueado_ate: null })
    .eq("id", s.id)
    .select("*")
    .single();
  if (error) throw new Erro(500, error.message);
  await evento(c, k.id, "contato_corrigido", `Contato de ${s.nome} corrigido. Motivo: ${motivo}`, {
    assinatura_id: s.id,
    dados: { antes: { email: s.email, telefone: s.telefone, canais: s.canais }, depois: { email, telefone, canais: novo.canais } },
  });
  // Invalida códigos pendentes enviados ao contato antigo
  await c.db.from("contrato_codigos_assinatura").update({ usado_em: new Date().toISOString() }).eq("assinatura_id", s.id).is("usado_em", null);
  if (novo.enviado_em) await enviarConvite(c, k, novo, "reenvio");
  return json({ ok: true });
}

async function acaoCancelar(c: Ctx, body: Row) {
  const k = await contratoVisivel(c, body.contrato_id);
  const n = await nivel(c);
  const motivo = String(body.motivo ?? "").trim();
  if (motivo.length < 5) throw new Erro(422, "Informe o motivo do cancelamento");
  if (["assinado", "assinado_processando"].includes(k.status)) throw new Erro(409, "Contrato assinado não pode ser cancelado. Use o distrato."); // RN20
  if (!["rascunho", ...STATUS_ATIVOS].includes(k.status)) throw new Erro(409, "Contrato já encerrado");
  if (n !== "admin") {
    if (k.created_by !== c.uid) throw new Erro(403, "Só quem gerou o contrato ou o Administrador pode cancelar"); // RN17
    const sigs = await signatarios(c, k.id);
    if (sigs.some((s) => s.status === "assinado")) {
      throw new Erro(403, "O Contratante já assinou: só o Administrador Uon1 Sign pode cancelar este contrato");
    }
  }
  const { error } = await c.db
    .from("contratos")
    .update({ status: "cancelado", cancelado_em: new Date().toISOString(), cancelado_por: c.uid, motivo_cancelamento: motivo })
    .eq("id", k.id);
  if (error) throw new Erro(500, error.message);
  await c.db.from("contrato_codigos_assinatura").update({ usado_em: new Date().toISOString() }).in(
    "assinatura_id",
    (await signatarios(c, k.id)).map((s) => s.id),
  ).is("usado_em", null);
  await evento(c, k.id, "cancelado", `Contrato cancelado. Motivo: ${motivo}`);
  if (k.trust_documento_id) {
    await encerrarDocumento(c.db, k.trust_documento_id, "cancelado", "Contrato cancelado pelo emissor antes da conclusão", c.uid);
  }
  if (k.status !== "rascunho") {
    await avisarSignatarios(c, k, "Contrato cancelado", `O contrato <strong>${esc(k.titulo)}</strong> (nº ${esc(k.numero)}) foi cancelado e o link de assinatura deixou de valer.`);
  }
  return json({ ok: true });
}

async function acaoUrl(c: Ctx, body: Row) {
  const k = await contratoVisivel(c, body.contrato_id);
  const final = body.tipo === "final";
  const path = final ? k.pdf_final_path : k.pdf_original_path;
  if (!path) throw new Erro(404, final ? "O PDF assinado ainda não está disponível" : "PDF não gerado");
  await evento(c, k.id, "download", final ? "PDF assinado baixado/visualizado" : "PDF original baixado/visualizado");
  return json({ url: await urlAssinada(c, path, 300, body.download ? `${k.numero}${final ? "-assinado" : ""}.pdf` : undefined) });
}

async function acaoWaStatus(c: Ctx) {
  if ((await nivel(c)) !== "admin") throw new Erro(403, "Só o Administrador Uon1 Sign");
  const r = await listarTemplatesMeta();
  if ("erro" in r) return json({ erro_meta: r.erro, templates: [], config: await configWhatsApp(c.db, c.msg) });
  return json({ templates: r.templates, config: await configWhatsApp(c.db, c.msg) });
}

async function acaoWaCriarPadrao(c: Ctx) {
  if ((await nivel(c)) !== "admin") throw new Erro(403, "Só o Administrador Uon1 Sign");
  const cfg = await configWhatsApp(c.db, c.msg);
  const r = await criarTemplatesPadrao(cfg?.idioma || "pt_BR");
  if ("erro" in r) throw new Erro(502, r.erro);
  return json(r);
}

// ---------------------------------------------------------------------------
// Ações públicas (página de assinatura)
// ---------------------------------------------------------------------------
async function porToken(c: Ctx, token: string): Promise<{ s: Row; k: Row }> {
  if (!/^[0-9a-f-]{36}$/i.test(token ?? "")) throw new Erro(404, "Link inválido");
  const { data: s } = await c.db.from("contrato_assinaturas").select("*").eq("link_token", token).maybeSingle();
  if (!s) throw new Erro(404, "Link inválido");
  const { data: k } = await c.db.from("contratos").select("*").eq("id", s.contrato_id).maybeSingle();
  if (!k || k.fluxo_versao < 2) throw new Erro(404, "Link inválido");
  return { s, k };
}

/** É a vez deste signatário? (RN12: todos de ordem menor já assinaram) */
async function eAVez(c: Ctx, k: Row, s: Row): Promise<boolean> {
  const sigs = await signatarios(c, k.id);
  return s.status === "pendente" && Boolean(s.enviado_em) && sigs.filter((x) => x.ordem < s.ordem).every((x) => x.status === "assinado");
}

function podeAssinarAgora(k: Row, s: Row): string | null {
  if (k.status === "cancelado") return "cancelado";
  if (k.status === "recusado") return "recusado";
  if (k.status === "expirado") return "expirado";
  if (s.status === "assinado") return "ja_assinou";
  if (s.status === "recusado") return "recusado";
  if (!STATUS_ATIVOS.includes(k.status)) return "indisponivel";
  if (s.link_expires_at && new Date(s.link_expires_at).getTime() < Date.now()) return "expirado";
  return null;
}

async function acaoPubAbrir(c: Ctx, body: Row) {
  const { s, k } = await porToken(c, body.token);
  const sigs = await signatarios(c, k.id);
  const bloqueio = podeAssinarAgora(k, s);
  const vez = !bloqueio && (await eAVez(c, k, s));
  const resposta: Row = {
    contrato: {
      numero: k.numero,
      titulo: k.titulo,
      status: k.status,
      motivo_recusa: k.status === "recusado" ? k.motivo_recusa : null,
      concluido_em: k.concluido_em,
      lacre_status: k.lacre_status,
      hash: k.hash_original,
      codigo_verificacao: k.trust_documento_id ? k.trust_codigo : null,
      url_validacao: k.trust_documento_id && k.trust_codigo ? urlValidacao(k.trust_codigo) : null,
    },
    signatario: {
      nome: s.nome,
      papel: papelRotulo(s.tipo),
      status: s.status,
      canais: s.canais ?? ["email"],
      email: mascararEmail(s.email),
      telefone: mascararTelefone(s.telefone),
      expira_em: s.link_expires_at,
      bloqueado_ate: s.bloqueado_ate && new Date(s.bloqueado_ate).getTime() > Date.now() ? s.bloqueado_ate : null,
      assinado_em: s.assinado_em,
    },
    // Só nome, papel e status dos demais — sem CPF, e-mail ou telefone (LGPD)
    signatarios: sigs.map((x) => ({ nome: x.nome, papel: papelRotulo(x.tipo), status: x.status, assinado_em: x.assinado_em, voce: x.id === s.id })),
    estado: bloqueio ?? (vez ? "pode_assinar" : "aguardando_outros"),
    pdf_url: null as string | null,
  };

  if (k.status === "assinado" && k.pdf_final_path) {
    resposta.pdf_url = await urlAssinada(c, k.pdf_final_path, 600);
    resposta.estado = "concluido";
    return json(resposta);
  }
  if (k.status === "assinado_processando") {
    resposta.estado = "processando";
    return json(resposta);
  }
  if (bloqueio && bloqueio !== "ja_assinou") return json(resposta);

  if (!(await integridadeOk(c, k))) {
    await falhaIntegridade(c, k, s.id);
    return json({ ...resposta, estado: "documento_indisponivel", pdf_url: null }); // US06 — Documento adulterado
  }
  resposta.pdf_url = await urlAssinada(c, k.pdf_original_path, 900);
  if (!s.visualizado_em && s.status === "pendente") {
    await c.db.from("contrato_assinaturas").update({ visualizado_em: new Date().toISOString() }).eq("id", s.id);
    await evento(c, k.id, "visualizado", `Documento aberto por ${s.nome}`, { assinatura_id: s.id });
  }
  return json(resposta);
}

async function acaoPubSolicitarCodigo(c: Ctx, body: Row) {
  const { s, k } = await porToken(c, body.token);
  const bloqueio = podeAssinarAgora(k, s);
  if (bloqueio) throw new Erro(409, "Este contrato não está disponível para assinatura");
  if (!(await eAVez(c, k, s))) throw new Erro(409, "Aguarde a assinatura dos signatários anteriores");
  const canal = body.canal === "whatsapp" ? "whatsapp" : "email";
  if (!(s.canais ?? ["email"]).includes(canal)) throw new Erro(400, "Canal não habilitado para este signatário");
  if (s.bloqueado_ate && new Date(s.bloqueado_ate).getTime() > Date.now()) throw new Erro(429, "Muitas tentativas. Tente novamente em alguns minutos.");

  const { count } = await c.db
    .from("contrato_codigos_assinatura")
    .select("id", { count: "exact", head: true })
    .eq("assinatura_id", s.id)
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if ((count ?? 0) >= CODIGO_MAX_POR_HORA) throw new Erro(429, "Limite de 5 códigos por hora. Tente mais tarde.");

  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  const codigo = n.toString().padStart(6, "0");
  // invalida códigos anteriores ainda abertos
  await c.db.from("contrato_codigos_assinatura").update({ usado_em: new Date().toISOString() }).eq("assinatura_id", s.id).is("usado_em", null);
  const destino = canal === "email" ? s.email : s.telefone;
  const { error } = await c.db.from("contrato_codigos_assinatura").insert({
    assinatura_id: s.id,
    hash_codigo: await sha256Hex(`${s.id}:${codigo}`),
    canal,
    destino,
    expira_em: new Date(Date.now() + CODIGO_VALIDADE_MIN * 60 * 1000).toISOString(),
  });
  if (error) throw new Erro(500, error.message);

  const vc = valoresBase(k, s, { codigo, validade: String(CODIGO_VALIDADE_MIN) });
  let r: { ok: boolean; erro?: string };
  if (canal === "email") {
    const conteudo = await emailDe(c, "codigo", vc, {
      assunto: `Código de assinatura: ${codigo}`,
      html: layoutEmail({
        titulo: "Seu código para assinar o contrato",
        paragrafos: [
          `Olá, ${esc(s.nome)}. Use o código abaixo para confirmar a assinatura do contrato <strong>${esc(k.titulo)}</strong> (nº ${esc(k.numero)}).`,
          `O código vale por ${CODIGO_VALIDADE_MIN} minutos e só pode ser usado uma vez. Se você não pediu este código, ignore esta mensagem.`,
        ],
        destaque: codigo,
      }),
    });
    r = await enviarEmail({
      from: await remetente(c, k.created_by),
      para: s.email,
      assunto: conteudo.assunto,
      html: conteudo.html,
      registro: { sensivel: true, contrato_id: k.id, enviado_por: k.created_by },
    });
  } else {
    r = await waDe(c, s.telefone, "codigo", vc);
  }
  await evento(c, k.id, r.ok ? "codigo_enviado" : "envio_falhou", r.ok ? `Código de assinatura enviado por ${canal === "email" ? "e-mail" : "WhatsApp"}` : `Falha ao enviar código: ${r.erro}`, {
    assinatura_id: s.id,
    canal,
  });
  if (!r.ok) throw new Erro(502, canal === "whatsapp" ? "Não foi possível enviar pelo WhatsApp. Tente por e-mail." : "Não foi possível enviar o código. Tente novamente.");
  return json({ ok: true, destino: canal === "email" ? mascararEmail(s.email) : mascararTelefone(s.telefone), validade_min: CODIGO_VALIDADE_MIN });
}

async function acaoPubAssinar(c: Ctx, body: Row) {
  const { s, k } = await porToken(c, body.token);
  if (podeAssinarAgora(k, s)) throw new Erro(409, "Este contrato não está disponível para assinatura");
  if (!(await eAVez(c, k, s))) throw new Erro(409, "Aguarde a assinatura dos signatários anteriores");
  if (body.aceite !== true) throw new Erro(422, "É preciso aceitar os termos do contrato");
  if (s.bloqueado_ate && new Date(s.bloqueado_ate).getTime() > Date.now()) throw new Erro(429, "Assinatura bloqueada por 15 minutos após 5 tentativas erradas");
  const codigo = soDigitos(body.codigo);
  if (codigo.length !== 6) throw new Erro(422, "Informe o código de 6 dígitos");

  const { data: cod } = await c.db
    .from("contrato_codigos_assinatura")
    .select("*")
    .eq("assinatura_id", s.id)
    .is("usado_em", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!cod) throw new Erro(422, "Solicite um código para assinar");
  if (new Date(cod.expira_em).getTime() < Date.now()) throw new Erro(422, "Código expirado, solicite um novo");

  if ((await sha256Hex(`${s.id}:${codigo}`)) !== cod.hash_codigo) {
    const tentativas = (cod.tentativas ?? 0) + 1;
    const esgotou = tentativas >= CODIGO_MAX_TENTATIVAS;
    await c.db
      .from("contrato_codigos_assinatura")
      .update({ tentativas, usado_em: esgotou ? new Date().toISOString() : null })
      .eq("id", cod.id);
    if (esgotou) {
      await c.db.from("contrato_assinaturas").update({ bloqueado_ate: new Date(Date.now() + BLOQUEIO_MIN * 60 * 1000).toISOString() }).eq("id", s.id);
      await evento(c, k.id, "assinatura_bloqueada", `Assinatura de ${s.nome} bloqueada por ${BLOQUEIO_MIN} minutos após ${CODIGO_MAX_TENTATIVAS} tentativas erradas`, { assinatura_id: s.id });
      throw new Erro(429, "Código incorreto. Assinatura bloqueada por 15 minutos.");
    }
    await evento(c, k.id, "codigo_incorreto", `Código incorreto informado (${tentativas}/${CODIGO_MAX_TENTATIVAS})`, { assinatura_id: s.id });
    throw new Erro(422, `Código incorreto. Restam ${CODIGO_MAX_TENTATIVAS - tentativas} tentativa(s).`);
  }

  // RN24: confere a integridade imediatamente antes de assinar
  if (!(await integridadeOk(c, k))) {
    await falhaIntegridade(c, k, s.id);
    throw new Erro(409, "Documento indisponível");
  }

  const agora = new Date().toISOString();
  await c.db.from("contrato_codigos_assinatura").update({ usado_em: agora }).eq("id", cod.id);
  const { data: assinado, error } = await c.db
    .from("contrato_assinaturas")
    .update({
      status: "assinado",
      assinado_em: agora,
      ip_assinatura: c.ip,
      user_agent: c.ua,
      hash_documento: k.hash_original,
      canal_validado: cod.canal,
      contato_validado: cod.destino,
      aceite_termos_em: agora,
      bloqueado_ate: null,
    })
    .eq("id", s.id)
    .eq("status", "pendente")
    .select("*")
    .maybeSingle();
  if (error) throw new Erro(500, error.message);
  if (!assinado) throw new Erro(409, "Assinatura já registrada");
  await evento(c, k.id, "assinado", `Assinado por ${s.nome} (${papelRotulo(s.tipo)}) com código enviado por ${cod.canal === "email" ? "e-mail" : "WhatsApp"}`, {
    assinatura_id: s.id,
    canal: cod.canal,
    dados: { hash_documento: k.hash_original, aceite_termos: true },
  });

  await trustSeguro(c, k, "assinatura", (docId) =>
    registrarEvento(c.db, docId, {
      tipo: "assinatura",
      descricao: `Assinatura da parte ${papelRotulo(s.tipo)} registrada (identificação por código de uso único)`,
      publico: true,
      dados: { ordem: s.ordem, hash_documento: k.hash_original },
    }),
  );

  const sigs = await signatarios(c, k.id);
  const proximo = sigs.find((x) => x.status === "pendente");
  if (proximo) {
    // Cada signatário tem o prazo inteiro a partir do próprio convite
    const t = await modeloDoContrato(c, k).catch(() => null);
    const prazoDias = Number(t?.prazo_assinatura_dias) || 15;
    const expira = new Date(Date.now() + prazoDias * DIA).toISOString();
    const { data: prox } = await c.db
      .from("contrato_assinaturas")
      .update({ enviado_em: agora, link_expires_at: expira })
      .eq("id", proximo.id)
      .select("*")
      .single();
    await c.db.from("contratos").update({ status: "parcialmente_assinado", ultima_assinatura_em: agora, expira_em: expira, link_expires_at: expira }).eq("id", k.id);
    await enviarConvite(c, { ...k, status: "parcialmente_assinado" }, prox, "convite");
    return json({ ok: true, estado: "aguardando_outros" });
  }

  await c.db.from("contratos").update({ status: "assinado_processando", ultima_assinatura_em: agora }).eq("id", k.id);
  const fim = await finalizar(c, k.id);
  return json({ ok: true, estado: fim ? "concluido" : "processando" });
}

async function acaoPubRecusar(c: Ctx, body: Row) {
  const { s, k } = await porToken(c, body.token);
  if (podeAssinarAgora(k, s)) throw new Erro(409, "Este contrato não está disponível");
  if (!(await eAVez(c, k, s))) throw new Erro(409, "Aguarde a assinatura dos signatários anteriores");
  const motivo = String(body.motivo ?? "").trim().slice(0, 1000);
  if (motivo.length < 5) throw new Erro(422, "Informe o motivo da recusa");
  const agora = new Date().toISOString();
  await c.db.from("contrato_assinaturas").update({ status: "recusado", recusado_em: agora, motivo_recusa: motivo }).eq("id", s.id).eq("status", "pendente");
  await c.db.from("contratos").update({ status: "recusado", recusado_em: agora, motivo_recusa: motivo }).eq("id", k.id);
  await evento(c, k.id, "recusado", `Recusado por ${s.nome}. Motivo: ${motivo}`, { assinatura_id: s.id });
  if (k.trust_documento_id) {
    await encerrarDocumento(c.db, k.trust_documento_id, "cancelado", "Assinatura recusada por uma das partes: o contrato não foi concluído");
  }
  await avisarVendedor(c, k, "Contrato recusado", `${esc(s.nome)} (${papelRotulo(s.tipo)}) recusou a assinatura. Motivo: <em>${esc(motivo)}</em>`, true);
  return json({ ok: true });
}

// ---------------------------------------------------------------------------
// Conclusão: relatório → lacre → guarda → cópias (RN14, RN23, RN25)
// ---------------------------------------------------------------------------
async function finalizar(c: Ctx, contratoId: string): Promise<boolean> {
  // Trava contra execução concorrente (cron + última assinatura): só um
  // processo consegue passar o lacre_status para "pendente". Uma trava velha
  // (processo que caiu no meio) é liberada pelo cron 10 min depois.
  const { data: atual } = await c.db.from("contratos").select("*").eq("id", contratoId).maybeSingle();
  if (!atual || atual.status !== "assinado_processando") return false;
  const travaVelha = atual.lacre_status === "pendente" && atual.lacre_em && Date.now() - new Date(atual.lacre_em).getTime() > 10 * 60 * 1000;
  let q = c.db
    .from("contratos")
    .update({ lacre_status: "pendente", lacre_em: new Date().toISOString() })
    .eq("id", contratoId)
    .eq("status", "assinado_processando");
  q = travaVelha ? q.eq("lacre_status", "pendente") : q.or("lacre_status.is.null,lacre_status.neq.pendente");
  const { data: k } = await q.select("*").maybeSingle();
  if (!k) return false;
  const sigs = await signatarios(c, contratoId);
  if (sigs.some((s) => s.status !== "assinado")) return false;

  try {
    const original = await baixar(c, k.pdf_original_path);
    if ((await sha256Hex(original)) !== k.hash_original) {
      await c.db.from("contratos").update({ lacre_status: "erro", lacre_erro: "Integridade do PDF original divergente" }).eq("id", k.id);
      await falhaIntegridade(c, k, null);
      return false;
    }
    const concluidoEm = sigs.map((s) => s.assinado_em).sort().pop() ?? new Date().toISOString();
    const linhas: LinhaRelatorio[] = sigs.map((s) => ({
      papel: papelRotulo(s.tipo),
      nome: s.nome,
      cpf: s.cpf,
      email: s.email,
      telefone: s.telefone ? mascarar("celular", s.telefone) : null,
      assinado_em: s.assinado_em,
      ip: s.ip_assinatura,
      user_agent: s.user_agent,
      canal: s.canal_validado,
      contato: s.canal_validado === "whatsapp" ? mascararTelefone(s.contato_validado) : s.contato_validado,
    }));
    let final = await anexarRelatorio(original, {
      numero: k.numero,
      titulo: k.titulo,
      hashOriginal: k.hash_original,
      concluidoEm,
      linhas,
      codigoVerificacao: k.trust_codigo,
      urlValidacao: k.trust_codigo ? urlValidacao(k.trust_codigo) : null,
    });

    // Selo ICP-Brasil + carimbo do tempo pelo Uon1 Trust (quando configurado)
    let lacreStatus = "nao_configurado";
    let carimbo: string | null = null;
    if (seloConfigurado()) {
      const { data: em } = await c.db.from("trust_emissores").select("slug, cnpj").eq("slug", EMISSOR).maybeSingle();
      const r = await selarPdf(final, { emissor: { slug: EMISSOR, cnpj: em?.cnpj ?? null }, codigo: k.trust_codigo ?? k.numero, hash: await sha256Hex(final) });
      if (!r.ok) {
        await c.db
          .from("contratos")
          .update({ lacre_status: "erro", lacre_erro: r.erro.slice(0, 500), lacre_tentativas: (k.lacre_tentativas ?? 0) + 1 })
          .eq("id", k.id);
        await evento(c, k.id, "lacre_falhou", `Falha no lacre/carimbo de tempo: ${r.erro}`, { sistema: true });
        return false; // cópias só depois do lacre (7.3)
      }
      final = r.pdf;
      carimbo = r.carimbo_tempo_em;
      lacreStatus = "concluido";
    }

    const hashFinal = await sha256Hex(final);
    const path = `finais/${k.id}/${hashFinal}.pdf`;
    const { error: upErr } = await c.db.storage.from(BUCKET).upload(path, final, { contentType: "application/pdf", upsert: false });
    if (upErr && !/exists|duplicate/i.test(upErr.message)) throw new Error(upErr.message);

    const base = (k.data_fim ?? concluidoEm.slice(0, 10)) as string;
    const [a, m, d] = base.split("-").map(Number);
    const guardarAte = new Date(Date.UTC(a + 5, m - 1, d)).toISOString().slice(0, 10); // D7: vigência + 5 anos

    const { error } = await c.db
      .from("contratos")
      .update({
        status: "assinado",
        pdf_final_path: path,
        hash_final: hashFinal,
        lacre_status: lacreStatus,
        lacre_em: new Date().toISOString(),
        lacre_erro: null,
        carimbo_tempo_em: carimbo,
        concluido_em: concluidoEm,
        guardar_ate: guardarAte,
      })
      .eq("id", k.id)
      .eq("status", "assinado_processando");
    if (error) throw new Error(error.message);
    await evento(
      c,
      k.id,
      "concluido",
      lacreStatus === "concluido"
        ? "Contrato concluído: relatório anexado, lacre ICP-Brasil e carimbo de tempo aplicados"
        : "Contrato concluído: relatório de assinaturas anexado (lacre ICP-Brasil ainda não configurado)",
      { sistema: true, dados: { hash_final: hashFinal, guardar_ate: guardarAte } },
    );

    await trustSeguro(c, k, "registro do assinado", (docId) =>
      registrarVersao(c.db, docId, {
        tipo: lacreStatus === "concluido" ? "selado" : "assinado",
        bytes: final,
        bucket: BUCKET,
        path,
        descricao:
          lacreStatus === "concluido"
            ? "Contrato assinado por todas as partes, com relatório de assinaturas e selo ICP-Brasil"
            : "Contrato assinado por todas as partes, com relatório de assinaturas",
        selo_status: lacreStatus === "concluido" ? "concluido" : "nao_configurado",
        selo_em: lacreStatus === "concluido" ? new Date().toISOString() : null,
      }),
    );

    // RN14: cópia a cada signatário pelos canais do convite + ao vendedor
    for (const s of sigs) await enviarCopia(c, k, s, final);
    const v = await emailDoUsuario(c, k.created_by);
    if (v.email && !sigs.some((s) => s.email === v.email)) await enviarCopia(c, k, null, final, { email: v.email, nome: v.nome ?? "" });
    return true;
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 500);
    await c.db.from("contratos").update({ lacre_status: "erro", lacre_erro: msg, lacre_tentativas: (k.lacre_tentativas ?? 0) + 1 }).eq("id", k.id);
    await evento(c, k.id, "finalizacao_falhou", `Falha ao concluir o contrato: ${msg}`, { sistema: true });
    return false;
  }
}

// ---------------------------------------------------------------------------
// Rotina horária
// ---------------------------------------------------------------------------
async function acaoProcessar(c: Ctx) {
  const resumo = { lembretes: 0, expirados: 0, finalizados: 0, alertas: 0 };
  const { data: ativos } = await c.db
    .from("contratos")
    .select("*")
    .eq("fluxo_versao", 2)
    .in("status", STATUS_ATIVOS)
    .limit(500);

  for (const k of ativos ?? []) {
    const sigs = await signatarios(c, k.id);
    const atual = sigs.find((s) => s.status === "pendente" && s.enviado_em);
    if (!atual) continue;

    // Expiração (RN15): prazo de cada convite
    if (atual.link_expires_at && new Date(atual.link_expires_at).getTime() < Date.now()) {
      const { error } = await c.db.from("contratos").update({ status: "expirado" }).eq("id", k.id).in("status", STATUS_ATIVOS);
      if (!error) {
        resumo.expirados++;
        await evento(c, k.id, "expirado", `Prazo de assinatura encerrado sem a assinatura de ${atual.nome}`, { assinatura_id: atual.id, sistema: true });
        if (k.trust_documento_id) {
          await encerrarDocumento(c.db, k.trust_documento_id, "cancelado", "Prazo de assinatura encerrado sem todas as assinaturas: o contrato não foi concluído");
        }
        await avisarVendedor(c, k, "Contrato expirado", `O prazo de assinatura terminou sem a assinatura de ${esc(atual.nome)}. Para seguir, gere um novo contrato.`);
      }
      continue;
    }

    // Lembretes D+3, D+7, D+12 (contados do convite deste signatário)
    if (!k.lembrete_ativo) continue;
    const dias = Math.floor((Date.now() - new Date(atual.enviado_em).getTime()) / DIA);
    const marcos: number[] = (k.lembrete_dias ?? [3, 7, 12]).filter((d: number) => d <= dias);
    const jaEnviados: number[] = atual.lembretes_enviados ?? [];
    const devidos = marcos.filter((d) => !jaEnviados.includes(d));
    if (!devidos.length) continue;
    await enviarConvite(c, k, atual, "lembrete", dias);
    await c.db.from("contrato_assinaturas").update({ lembretes_enviados: [...new Set([...jaEnviados, ...devidos])], ultimo_lembrete_em: new Date().toISOString() }).eq("id", atual.id);
    resumo.lembretes++;
  }

  // Conclusões pendentes (lacre/carimbo com nova tentativa) e alerta após 1h
  const { data: processando } = await c.db.from("contratos").select("*").eq("fluxo_versao", 2).eq("status", "assinado_processando").limit(100);
  for (const k of processando ?? []) {
    if (await finalizar(c, k.id)) {
      resumo.finalizados++;
      continue;
    }
    const desde = new Date(k.ultima_assinatura_em ?? k.updated_at).getTime();
    if (!k.lacre_alertado_em && Date.now() - desde > ALERTA_LACRE_MIN * 60 * 1000) {
      await alertarAdmins(c, k, "Contrato assinado aguardando processamento", `O contrato foi assinado por todos, mas a conclusão (relatório/lacre) não terminou em 1 hora. Último erro: ${k.lacre_erro ?? "—"}`);
      await c.db.from("contratos").update({ lacre_alertado_em: new Date().toISOString() }).eq("id", k.id);
      resumo.alertas++;
    }
  }
  return json({ ok: true, ...resumo });
}

// ---------------------------------------------------------------------------
// Proposta comercial: cotação → aceite do cliente → contrato → assinatura
// ---------------------------------------------------------------------------
const PROPOSTA_VALIDADE_DIAS = 15;
const SESSAO_PROPOSTA_MIN = 120;
const CONTRATO_ENCERRADO = ["cancelado", "recusado", "expirado"];
const numeroCotacao = (q: Row) => `COT-${String(q.numero).padStart(6, "0")}`;
const dataBR = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");

/** Cotação lida com a permissão do próprio usuário (RLS do Comercial). */
async function cotacaoDoUsuario(c: Ctx, id: string): Promise<Row> {
  const cli = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: c.req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const { data } = await cli.from("comercial_cotacoes").select("*").eq("id", id ?? "").maybeSingle();
  if (!data) throw new Erro(404, "Cotação não encontrada");
  return data;
}

async function contratoDaCotacao(c: Ctx, q: Row): Promise<Row | null> {
  if (!q.contrato_id) return null;
  const { data } = await c.db.from("contratos").select("*").eq("id", q.contrato_id).maybeSingle();
  return data ?? null;
}

async function contextoProposta(c: Ctx, q: Row) {
  const [{ data: lead }, { data: vendedor }, { data: t }] = await Promise.all([
    c.db.from("comercial_leads").select("nome, associacao, whatsapp").eq("id", q.lead_id).maybeSingle(),
    q.vendedor_id
      ? c.db.from("comercial_vendedores").select("nome, whatsapp, email, profile_id").eq("id", q.vendedor_id).maybeSingle()
      : Promise.resolve({ data: null }),
    q.template_id ? c.db.from("contrato_templates").select("*").eq("id", q.template_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const modelo = t && t.ativo !== false && t.fluxo_versao >= 2 ? (t as Row) : null;
  const campos: CampoModelo[] = modelo ? (Array.isArray(modelo.campos) && modelo.campos.length ? modelo.campos : CAMPOS_PADRAO) : [];
  return { lead: (lead ?? {}) as Row, vendedor: (vendedor ?? null) as Row | null, t: modelo, campos };
}

/** Só as condições comerciais (preço, prazo, vigência) valem como termos. */
function termosDe(campos: CampoModelo[], q: Row): Dados {
  const termos: Dados = {};
  for (const cp of campos.filter(campoComercial)) {
    const v = (q.termos ?? {})[cp.chave];
    if (v != null && String(v).trim() !== "") termos[cp.chave] = String(v);
  }
  return termos;
}

function valoresProposta(q: Row, lead: Row, t: Row | null, extra: Valores = {}): Valores {
  return {
    nome: lead.nome ?? "",
    contrato: q.produto ?? t?.titulo ?? "Proposta comercial",
    numero: numeroCotacao(q),
    link: q.proposta_token ? linkProposta(q.proposta_token) : "",
    token: q.proposta_token ?? "",
    caminho: q.proposta_token ? `proposta/${q.proposta_token}` : "",
    prazo: dataBR(q.validade_ate),
    empresa: t?.contratada?.razao_social || "Vangard Gestora",
    valor: formatarMoeda(Number(q.valor) || 0),
    ...extra,
  };
}

/** Vendedor envia a proposta ao cliente por e-mail, WhatsApp ou ambos (ao menos um). */
async function acaoPropEnviar(c: Ctx, body: Row) {
  const q = await cotacaoDoUsuario(c, body.cotacao_id);
  const { data: pode } = await c.db.rpc("comercial_pode_editar", { _viewer: c.uid, _vendedor_id: q.vendedor_id });
  if (!pode) throw new Erro(403, "Você não pode enviar esta cotação");
  if (!["rascunho", "enviada", "recusada"].includes(q.status)) throw new Erro(409, "Esta cotação não pode mais ser enviada como proposta");
  if (q.aceite_em && q.status !== "recusada") throw new Erro(409, "O cliente já aceitou esta proposta");
  const { lead, t, campos } = await contextoProposta(c, q);
  if (!t) throw new Erro(409, `O produto "${q.produto ?? "—"}" não tem modelo de contrato vinculado. Peça ao administrador para configurar a tabela de preços.`);
  const pend = pendenciasDoModelo(t.contratada ?? {}, t.signatario_contratada ?? {}, t.conteudo_html);
  if (pend.length) throw new Erro(409, `O modelo de contrato precisa ser configurado pelo administrador: ${pend.join(", ")}`);
  const comerciais = campos.filter(campoComercial);
  const errosTermos = validarDados(comerciais, termosDe(campos, q));
  if (Object.keys(errosTermos).length) {
    const rotulos = comerciais.filter((cp) => errosTermos[cp.chave]).map((cp) => cp.rotulo);
    throw new Erro(422, `Preencha os valores da proposta antes de enviar: ${rotulos.join(", ")}`);
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const telefone = soDigitos(body.telefone);
  const whatsapp = Boolean(body.whatsapp);
  if (email && !emailValido(email)) throw new Erro(422, "Informe um e-mail válido do cliente");
  if (!email && !whatsapp) throw new Erro(422, "Informe o e-mail do cliente ou envie por WhatsApp");
  if (whatsapp && telefone.length !== 11) throw new Erro(422, "Celular com WhatsApp deve ter 11 dígitos (DDD + número)");

  const agora = new Date();
  const patch = {
    proposta_token: q.proposta_token ?? crypto.randomUUID(),
    proposta_enviada_em: agora.toISOString(),
    validade_ate: new Date(agora.getTime() + PROPOSTA_VALIDADE_DIAS * DIA).toISOString(),
    cliente_email: email || null,
    cliente_telefone: telefone || null,
    proposta_canais: [...(email ? ["email"] : []), ...(whatsapp ? ["whatsapp"] : [])],
    // novo envio: aceite e contrato de uma rodada recusada não valem mais
    ...(q.status === "recusada"
      ? { aceite_em: null, aceite_ip: null, aceite_user_agent: null, aceite_canal: null, aceite_contato: null, aceite_termos: null, contrato_id: null, proposta_vista_em: null }
      : {}),
  };
  const { data: q2, error } = await c.db.from("comercial_cotacoes").update(patch).eq("id", q.id).select("*").single();
  if (error) throw new Erro(500, error.message);

  const v = valoresProposta(q2, lead, t);
  const link = String(v.link);
  if (email) {
    const conteudo = await emailDe(
      c,
      "proposta",
      v,
      {
        assunto: `Proposta comercial ${v.numero} — ${v.contrato}`,
        html: layoutEmail({
          titulo: "Sua proposta comercial está pronta",
          paragrafos: [
            `Olá, ${esc(String(v.nome))}.`,
            `A proposta <strong>${esc(String(v.contrato))}</strong> (nº ${esc(String(v.numero))}), no valor de <strong>${esc(String(v.valor))}</strong>, está disponível para a sua análise.`,
            `Abra o link para ver os valores, dar o aceite e preencher os dados do contrato. A proposta vale até <strong>${esc(String(v.prazo))}</strong>.`,
          ],
          botao: { texto: "Ver proposta", url: link },
        }),
      },
      { texto: "Ver proposta", url: link },
    );
    const mail = await enviarEmail({
      from: await remetente(c, c.uid!),
      para: email,
      assunto: conteudo.assunto,
      html: conteudo.html,
      registro: { origem: "proposta", enviado_por: c.uid },
    });
    if (!mail.ok) throw new Erro(502, "Não foi possível enviar o e-mail da proposta. Tente novamente.");
  }
  let whatsappOk: boolean | null = null;
  if (whatsapp) whatsappOk = (await waDe(c, telefone, "proposta", v)).ok;
  if (!email && !whatsappOk) throw new Erro(502, "O WhatsApp não foi entregue. Confira o número ou envie por e-mail.");
  // enviar (ou reenviar) coloca a cotação em "Enviada"; o gatilho do banco tira
  // o lead da etapa "Pendente enviar proposta", inclusive no reenvio
  await c.db.from("comercial_cotacoes").update({ status: "enviada", recusada_em: null, motivo_recusa: null }).eq("id", q.id);
  return json({ ok: true, whatsapp: whatsappOk, link });
}

/** Nome, associação e vendedor do lead, para as mensagens do Comercial ao cliente. */
async function valoresDoLead(c: Ctx, lead: Row): Promise<Valores> {
  const { data: vend } = lead.vendedor_id
    ? await c.db.from("comercial_vendedores").select("nome, whatsapp").eq("id", lead.vendedor_id).maybeSingle()
    : { data: null };
  const d = soDigitos(vend?.whatsapp).replace(/^55(?=\d{11}$)/, "");
  return {
    nome: lead.nome,
    associacao: lead.associacao || "a sua associação",
    contrato: lead.produto || "gestão da associação",
    empresa: "Vangard Gestora",
    vendedor: vend?.nome || "a nossa equipe",
    contato: d.length === 11 ? ` pelo WhatsApp (${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : "",
  };
}

/** Envia pelos canais pedidos e devolve o que cada um respondeu. */
async function enviarAoCliente(
  c: Ctx,
  tipo: TemplateWa,
  v: Valores,
  para: { email: string | null; telefone: string | null; remetente: string },
  padrao: { assunto: string; titulo: string; paragrafos: string[]; botao?: { texto: string; url: string } },
) {
  let emailOk: boolean | null = null;
  let whatsappOk: boolean | null = null;
  let erroWhatsapp: string | null = null;
  if (para.email) {
    const m = await emailDe(c, tipo, v, { assunto: padrao.assunto, html: layoutEmail(padrao) }, padrao.botao);
    const r = await enviarEmail({
      from: await remetente(c, para.remetente),
      para: para.email,
      assunto: m.assunto,
      html: m.html,
      registro: { origem: tipo, enviado_por: para.remetente },
    });
    emailOk = r.ok;
  }
  if (para.telefone) {
    const r = await waDe(c, para.telefone, tipo, v);
    whatsappOk = r.ok;
    if (!r.ok) {
      console.error(`[comercial] WhatsApp ${tipo}:`, r.erro);
      erroWhatsapp = motivoWhatsApp(r.erro);
    }
  }
  const canais = [...(emailOk ? ["email"] : []), ...(whatsappOk ? ["whatsapp"] : [])];
  return { emailOk, whatsappOk, erroWhatsapp, canais };
}

/** Negócio fechado: boas-vindas ao cliente com o link de um formulário publicado. */
async function acaoFormEnviar(c: Ctx, body: Row) {
  const { data: lead } = await c.db.from("comercial_leads").select("*").eq("id", String(body.lead_id ?? "")).maybeSingle();
  if (!lead) throw new Erro(404, "Lead não encontrado");
  const { data: pode } = await c.db.rpc("comercial_pode_editar", { _viewer: c.uid, _vendedor_id: lead.vendedor_id });
  if (!pode) throw new Erro(403, "Você não pode enviar mensagens para este lead");
  const { data: form } = await c.db.from("formularios").select("id, titulo, slug, status").eq("id", String(body.formulario_id ?? "")).maybeSingle();
  if (!form || form.status !== "publicado") throw new Erro(409, "Este formulário não está publicado");

  const email = String(body.email ?? "").trim().toLowerCase();
  const telefone = soDigitos(body.telefone);
  const whatsapp = Boolean(body.whatsapp);
  if (email && !emailValido(email)) throw new Erro(422, "Informe um e-mail válido do cliente");
  if (!email && !whatsapp) throw new Erro(422, "Escolha ao menos um canal de envio");
  if (whatsapp && telefone.length !== 11) throw new Erro(422, "Celular com WhatsApp deve ter 11 dígitos (DDD + número)");

  const link = linkFormulario(form.slug);
  const v: Valores = { ...(await valoresDoLead(c, lead)), link, token: form.slug, caminho: `f/${form.slug}` };
  const r = await enviarAoCliente(c, "formulario", v, { email: email || null, telefone: whatsapp ? telefone : null, remetente: c.uid! }, {
    assunto: "Boas-vindas à Vangard! Queremos conhecer melhor a sua associação",
    titulo: "Boas-vindas à Vangard",
    paragrafos: [
      `Olá, ${esc(String(v.nome))}. É um prazer ter ${esc(String(v.associacao))} como parceira.`,
      "Para conhecermos melhor a associação e preparar os próximos passos, pedimos que você preencha o formulário abaixo.",
    ],
    botao: { texto: "Preencher formulário", url: link },
  });
  if (r.canais.length) {
    await c.db.from("comercial_lead_passos").insert({
      lead_id: lead.id,
      etapa_de: lead.etapa_id,
      etapa_para: lead.etapa_id,
      tipo: "formulario",
      dados: { formulario: form.titulo, slug: form.slug, canais: r.canais, email: r.emailOk ? email : undefined },
      user_id: c.uid,
    });
  }
  return json({ ok: r.canais.length > 0, email: r.emailOk, whatsapp: r.whatsappOk, erro_whatsapp: r.erroWhatsapp, link });
}

// ---------------------------------------------------------------------------
// Lembrete automático ao cliente enquanto a proposta espera resposta
// ---------------------------------------------------------------------------
const LEMBRETE_MAX_FALHAS = 3;
const hojeBR = (maisDias = 0) => new Date(Date.now() + maisDias * DIA).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

async function avisarSobreLembrete(c: Ctx, lead: Row, r: Row, titulo: string, texto: string | null) {
  const { data: dono } = await c.db.rpc("comercial_dono", { _vendedor_id: lead.vendedor_id });
  await c.db.from("comercial_notificacoes").insert({
    user_id: dono ?? r.criado_por,
    // sem o prefixo "lembrete_": a rotina das 8h apaga esses avisos quando não lidos
    tipo: "aviso_lembrete_cliente",
    entidade: "lead",
    entidade_id: lead.id,
    titulo,
    texto,
  });
}

/** Envia um lembrete. `encerrado`: a proposta não espera mais resposta. */
async function lembrarCliente(c: Ctx, r: Row, lead: Row): Promise<{ ok: boolean; erro: string | null; encerrado?: string }> {
  const agora = new Date().toISOString();
  const gravar = (patch: Row) => c.db.from("comercial_lembretes_cliente").update({ ...patch, updated_at: agora }).eq("lead_id", lead.id);

  const { data: q } = await c.db
    .from("comercial_cotacoes")
    .select("*")
    .eq("lead_id", lead.id)
    .not("proposta_token", "is", null)
    .is("arquivado_em", null)
    .order("proposta_enviada_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (q) {
    const vencida = q.validade_ate && new Date(q.validade_ate).getTime() < Date.now();
    const motivo = q.status !== "enviada" || q.aceite_em ? "A proposta já foi respondida ou cancelada" : vencida ? "A proposta venceu" : null;
    if (motivo) {
      await gravar({ ativo: false, encerrado_motivo: motivo });
      await avisarSobreLembrete(c, lead, r, `Lembretes ao cliente encerrados: ${lead.nome}`, `${motivo}.`);
      return { ok: false, erro: null, encerrado: motivo };
    }
  }

  const base = await valoresDoLead(c, lead);
  const para = {
    email: r.canais.includes("email") ? r.email : null,
    telefone: r.canais.includes("whatsapp") ? r.telefone : null,
    remetente: r.criado_por,
  };
  let e: Awaited<ReturnType<typeof enviarAoCliente>>;
  if (q) {
    const { t } = await contextoProposta(c, q);
    const v: Valores = { ...base, ...valoresProposta(q, lead, t) };
    e = await enviarAoCliente(c, "lembrete_proposta", v, para, {
      assunto: `Lembrete: sua proposta ${v.numero} está disponível`,
      titulo: "Sua proposta continua disponível",
      paragrafos: [`Olá, ${esc(String(v.nome))}. A proposta nº ${esc(String(v.numero))}, de ${esc(String(v.valor))}, vale até <strong>${esc(String(v.prazo))}</strong>.`],
      botao: { texto: "Ver proposta", url: String(v.link) },
    });
  } else {
    e = await enviarAoCliente(c, "lembrete_contato", base, para, {
      assunto: "Sobre a proposta da Vangard",
      titulo: "Conseguiu avaliar a nossa proposta?",
      paragrafos: [`Olá, ${esc(String(base.nome))}. Passando para lembrar da nossa proposta. Fale com ${esc(String(base.vendedor))}${esc(String(base.contato))}.`],
    });
  }

  const erros = [e.emailOk === false ? "e-mail não enviado" : null, e.whatsappOk === false ? `WhatsApp: ${e.erroWhatsapp}` : null].filter(Boolean);
  const erro = erros.length ? erros.join("; ") : null;
  if (!e.canais.length) {
    const falhas = (r.falhas ?? 0) + 1;
    const parou = falhas >= LEMBRETE_MAX_FALHAS;
    await gravar({ falhas, ultimo_erro: erro, ...(parou ? { ativo: false, encerrado_motivo: "3 falhas seguidas no envio" } : {}) });
    await avisarSobreLembrete(c, lead, r, `Lembrete ao cliente não enviado: ${lead.nome}`, `${erro}${parou ? ". Os lembretes foram desligados." : ""}`);
    return { ok: false, erro };
  }
  const enviados = (r.enviados ?? 0) + 1;
  const fim = enviados >= r.max_envios;
  await gravar({ enviados, falhas: 0, ultimo_em: agora, ultimo_erro: erro, ...(fim ? { ativo: false, encerrado_motivo: "Todos os lembretes foram enviados" } : {}) });
  await c.db.from("comercial_lead_passos").insert({
    lead_id: lead.id,
    etapa_de: lead.etapa_id,
    etapa_para: lead.etapa_id,
    tipo: "lembrete_cliente",
    dados: { canais: e.canais, envio: enviados, max_envios: r.max_envios },
    user_id: c.uid ?? r.criado_por,
  });
  if (fim && !c.uid) await avisarSobreLembrete(c, lead, r, `Último lembrete enviado: ${lead.nome}`, "O cliente ainda não respondeu à proposta.");
  return { ok: true, erro };
}

/** Rotina diária (cron). Só em horário comercial, mesmo que alguém chame fora dele. */
async function acaoComercialLembretes(c: Ctx) {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const parte = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  const hora = Number(parte("hour"));
  if (["Sat", "Sun"].includes(parte("weekday")) || hora < 8 || hora >= 19) return json({ ok: true, fora_do_horario: true });

  const { data: devidos } = await c.db.from("comercial_lembretes_cliente").select("*").eq("ativo", true).lte("proximo_em", hojeBR()).order("proximo_em").limit(100);
  const resumo = { enviados: 0, falhas: 0, encerrados: 0 };
  for (const r of devidos ?? []) {
    // reserva antes de enviar: duas execuções juntas não mandam duas vezes
    const { data: meu } = await c.db
      .from("comercial_lembretes_cliente")
      .update({ proximo_em: hojeBR(r.cada_dias) })
      .eq("lead_id", r.lead_id)
      .eq("ativo", true)
      .eq("proximo_em", r.proximo_em)
      .select("lead_id");
    if (!meu?.length) continue;
    const { data: lead } = await c.db.from("comercial_leads").select("*").eq("id", r.lead_id).maybeSingle();
    if (!lead || lead.arquivado_em) continue;
    try {
      const x = await lembrarCliente(c, r, lead);
      if (x.encerrado) resumo.encerrados++;
      else if (x.ok) resumo.enviados++;
      else resumo.falhas++;
    } catch (e) {
      console.error("[comercial_lembretes]", r.lead_id, e);
      resumo.falhas++;
    }
  }
  return json({ ok: true, ...resumo });
}

/** "Enviar agora" no lead: adianta o próximo lembrete. */
async function acaoLembreteAgora(c: Ctx, body: Row) {
  const { data: lead } = await c.db.from("comercial_leads").select("*").eq("id", String(body.lead_id ?? "")).maybeSingle();
  if (!lead) throw new Erro(404, "Lead não encontrado");
  const { data: pode } = await c.db.rpc("comercial_pode_editar", { _viewer: c.uid, _vendedor_id: lead.vendedor_id });
  if (!pode) throw new Erro(403, "Você não pode enviar mensagens para este lead");
  const { data: r } = await c.db.from("comercial_lembretes_cliente").select("*").eq("lead_id", lead.id).eq("ativo", true).maybeSingle();
  if (!r) throw new Erro(409, "O lembrete deste lead está desligado");
  if (r.ultimo_em && Date.now() - new Date(r.ultimo_em).getTime() < 60 * 60 * 1000) throw new Erro(429, "O cliente recebeu um lembrete há menos de 1 hora");
  await c.db.from("comercial_lembretes_cliente").update({ proximo_em: hojeBR(r.cada_dias) }).eq("lead_id", lead.id);
  return json(await lembrarCliente(c, r, lead));
}

async function propostaPorToken(c: Ctx, token: string): Promise<Row> {
  if (!/^[0-9a-f-]{36}$/i.test(token ?? "")) throw new Erro(404, "Link inválido");
  const { data } = await c.db.from("comercial_cotacoes").select("*").eq("proposta_token", token).maybeSingle();
  if (!data) throw new Erro(404, "Link inválido");
  return data;
}

type EstadoProposta = "aberta" | "aceita" | "contratada" | "concluida" | "expirada" | "recusada" | "cancelada" | "indisponivel";

async function estadoProposta(c: Ctx, q: Row): Promise<{ estado: EstadoProposta; k: Row | null; tokenAssinatura: string | null }> {
  const k = await contratoDaCotacao(c, q);
  if (["cancelada", "cancelamento_solicitado"].includes(q.status) || q.arquivado_em) return { estado: "cancelada", k, tokenAssinatura: null };
  if (q.status === "recusada") return { estado: "recusada", k, tokenAssinatura: null };
  if (k && CONTRATO_ENCERRADO.includes(k.status)) return { estado: "cancelada", k, tokenAssinatura: null };
  if (k && k.status !== "rascunho") {
    const { data: s } = await c.db
      .from("contrato_assinaturas")
      .select("link_token")
      .eq("contrato_id", k.id)
      .eq("tipo", "contratante")
      .maybeSingle();
    return { estado: k.status === "assinado" ? "concluida" : "contratada", k, tokenAssinatura: s?.link_token ?? null };
  }
  if (!q.template_id) return { estado: "indisponivel", k, tokenAssinatura: null };
  if (q.aceite_em) return { estado: "aceita", k, tokenAssinatura: null };
  if (q.validade_ate && new Date(q.validade_ate).getTime() < Date.now()) return { estado: "expirada", k, tokenAssinatura: null };
  return { estado: "aberta", k, tokenAssinatura: null };
}

async function acaoPropAbrir(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  const { estado, tokenAssinatura } = await estadoProposta(c, q);
  const { lead, vendedor, t, campos } = await contextoProposta(c, q);
  const termos = q.aceite_termos?.termos ?? termosDe(campos, q);
  if (!q.proposta_vista_em && estado === "aberta") {
    await c.db.from("comercial_cotacoes").update({ proposta_vista_em: new Date().toISOString() }).eq("id", q.id);
  }
  return json({
    estado,
    proposta: {
      numero: numeroCotacao(q),
      produto: q.produto,
      modelo: t?.titulo ?? null,
      empresa: t?.contratada?.razao_social || "Vangard Gestora",
      vendedor: vendedor?.nome ?? null,
      cliente: lead.nome ?? null,
      associacao: lead.associacao ?? null,
      descricao: q.descricao,
      validade_ate: q.validade_ate,
      total: Number(q.aceite_termos?.valor ?? q.valor) || 0,
      termos: campos
        .filter(campoComercial)
        .filter((cp) => termos[cp.chave] != null && String(termos[cp.chave]).trim() !== "")
        .map((cp) => ({ chave: cp.chave, rotulo: cp.rotulo, tipo: cp.tipo, clausula: cp.clausula ?? null, valor: String(termos[cp.chave]) })),
    },
    contato: {
      canais: q.proposta_canais ?? ["email"],
      email: mascararEmail(q.cliente_email),
      telefone: mascararTelefone(q.cliente_telefone),
    },
    aceite_em: q.aceite_em,
    assinatura_token: tokenAssinatura,
  });
}

async function acaoPropCodigo(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  const { estado } = await estadoProposta(c, q);
  if (!["aberta", "aceita"].includes(estado)) throw new Erro(409, "Esta proposta não está disponível para aceite");
  const canal = body.canal === "whatsapp" ? "whatsapp" : "email";
  if (!(q.proposta_canais ?? ["email"]).includes(canal)) throw new Erro(400, "Canal não habilitado para esta proposta");
  const destino = canal === "email" ? q.cliente_email : q.cliente_telefone;
  if (!destino) throw new Erro(409, "Contato do cliente não informado. Fale com o vendedor.");

  const { count } = await c.db
    .from("comercial_proposta_codigos")
    .select("id", { count: "exact", head: true })
    .eq("cotacao_id", q.id)
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if ((count ?? 0) >= CODIGO_MAX_POR_HORA) throw new Erro(429, "Limite de 5 códigos por hora. Tente mais tarde.");

  const codigo = (crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).toString().padStart(6, "0");
  await c.db.from("comercial_proposta_codigos").update({ usado_em: new Date().toISOString() }).eq("cotacao_id", q.id).is("usado_em", null);
  const { error } = await c.db.from("comercial_proposta_codigos").insert({
    cotacao_id: q.id,
    hash_codigo: await sha256Hex(`${q.id}:${codigo}`),
    canal,
    destino,
    expira_em: new Date(Date.now() + CODIGO_VALIDADE_MIN * 60 * 1000).toISOString(),
  });
  if (error) throw new Erro(500, error.message);

  const { lead, vendedor, t } = await contextoProposta(c, q);
  const v = valoresProposta(q, lead, t, { codigo, validade: String(CODIGO_VALIDADE_MIN) });
  let r: { ok: boolean; erro?: string };
  if (canal === "email") {
    const dono = vendedor?.profile_id ?? q.created_by;
    r = await enviarEmail({
      from: await remetente(c, dono),
      para: destino,
      assunto: `Código de confirmação: ${codigo}`,
      registro: { sensivel: true, origem: "proposta", enviado_por: dono ?? null },
      html: layoutEmail({
        titulo: "Seu código para aceitar a proposta",
        paragrafos: [
          `Olá, ${esc(String(v.nome))}. Use o código abaixo para confirmar o aceite da proposta <strong>${esc(String(v.contrato))}</strong> (nº ${esc(String(v.numero))}).`,
          `O código vale por ${CODIGO_VALIDADE_MIN} minutos e só pode ser usado uma vez. Se você não pediu este código, ignore esta mensagem.`,
        ],
        destaque: codigo,
      }),
    });
  } else {
    r = await waDe(c, destino, "codigo", v);
  }
  if (!r.ok) throw new Erro(502, canal === "whatsapp" ? "Não foi possível enviar pelo WhatsApp. Tente por e-mail." : "Não foi possível enviar o código. Tente novamente.");
  return json({ ok: true, destino: canal === "email" ? mascararEmail(destino) : mascararTelefone(destino), validade_min: CODIGO_VALIDADE_MIN });
}

/** Cliente recusa a proposta (antes de gerar o contrato). O vendedor é avisado e pode reenviar. */
async function acaoPropRecusar(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  const { estado } = await estadoProposta(c, q);
  if (!["aberta", "aceita"].includes(estado)) throw new Erro(409, "Esta proposta não está disponível");
  const motivo = String(body.motivo ?? "").trim().slice(0, 1000);
  if (motivo.length < 5) throw new Erro(422, "Conte em poucas palavras o motivo da recusa");
  const { error } = await c.db
    .from("comercial_cotacoes")
    .update({ status: "recusada", recusada_em: new Date().toISOString(), motivo_recusa: motivo, sessao_hash: null, sessao_expira_em: null })
    .eq("id", q.id);
  if (error) throw new Erro(500, error.message);
  return json({ ok: true });
}

/** Confere o código, registra o aceite (uma vez) e abre a sessão de preenchimento. */
async function acaoPropConfirmar(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  const { estado, k } = await estadoProposta(c, q);
  if (!["aberta", "aceita"].includes(estado)) throw new Erro(409, "Esta proposta não está disponível para aceite");
  if (!q.aceite_em && body.aceite !== true) throw new Erro(422, "É preciso aceitar os valores e as condições da proposta");
  const codigo = soDigitos(body.codigo);
  if (codigo.length !== 6) throw new Erro(422, "Informe o código de 6 dígitos");

  const { data: cod } = await c.db
    .from("comercial_proposta_codigos")
    .select("*")
    .eq("cotacao_id", q.id)
    .is("usado_em", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!cod) throw new Erro(422, "Solicite um código para continuar");
  if (new Date(cod.expira_em).getTime() < Date.now()) throw new Erro(422, "Código expirado, solicite um novo");
  if ((await sha256Hex(`${q.id}:${codigo}`)) !== cod.hash_codigo) {
    const tentativas = (cod.tentativas ?? 0) + 1;
    const esgotou = tentativas >= CODIGO_MAX_TENTATIVAS;
    await c.db.from("comercial_proposta_codigos").update({ tentativas, usado_em: esgotou ? new Date().toISOString() : null }).eq("id", cod.id);
    throw new Erro(esgotou ? 429 : 422, esgotou ? "Código incorreto. Solicite um novo código." : `Código incorreto. Restam ${CODIGO_MAX_TENTATIVAS - tentativas} tentativa(s).`);
  }

  const agora = new Date().toISOString();
  await c.db.from("comercial_proposta_codigos").update({ usado_em: agora }).eq("id", cod.id);
  const { lead, t, campos } = await contextoProposta(c, q);
  if (!t) throw new Erro(409, "Proposta indisponível. Fale com o vendedor.");

  const sessao = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
  const patch: Row = {
    sessao_hash: await sha256Hex(`${q.id}:${sessao}`),
    sessao_expira_em: new Date(Date.now() + SESSAO_PROPOSTA_MIN * 60 * 1000).toISOString(),
  };
  if (!q.aceite_em) {
    Object.assign(patch, {
      aceite_em: agora,
      aceite_ip: c.ip,
      aceite_user_agent: c.ua,
      aceite_canal: cod.canal,
      aceite_contato: cod.destino,
      // retrato do que foi aceito: não muda mais
      aceite_termos: { produto: q.produto, valor: Number(q.valor) || 0, termos: termosDe(campos, q), modelo: t.titulo, modelo_versao: t.versao },
      status: "aprovada",
    });
  }
  const { error } = await c.db.from("comercial_cotacoes").update(patch).eq("id", q.id);
  if (error) throw new Erro(500, error.message);

  // Dados já conhecidos entram preenchidos; o cliente confere e completa
  const iniciais: Dados = {};
  campos.filter((cp) => !campoComercial(cp)).forEach((cp) => {
    if (cp.padrao) iniciais[cp.chave] = cp.padrao;
  });
  if (q.cliente_email) iniciais.Email = q.cliente_email;
  if (lead.associacao) iniciais.Contratante = lead.associacao;
  if (lead.nome) iniciais.Representante_Legal = lead.nome;
  const salvos: Dados = k?.status === "rascunho" ? (k.variaveis_preenchidas ?? {}) : {};
  for (const cp of campos.filter((x) => !campoComercial(x))) if (salvos[cp.chave]) iniciais[cp.chave] = salvos[cp.chave];

  return json({
    ok: true,
    sessao,
    aceite_em: q.aceite_em ?? agora,
    campos: campos.filter((cp) => !campoComercial(cp)),
    dados: iniciais,
  });
}

async function exigirSessaoProposta(q: Row, sessao: unknown) {
  const ok =
    typeof sessao === "string" &&
    q.sessao_hash &&
    q.sessao_expira_em &&
    new Date(q.sessao_expira_em).getTime() > Date.now() &&
    (await sha256Hex(`${q.id}:${sessao}`)) === q.sessao_hash;
  if (!ok) throw new Erro(401, "Sessão expirada. Confirme novamente com um código.");
}

/** Cliente preencheu os dados: gera (ou atualiza) o contrato da cotação. */
async function acaoPropDados(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  await exigirSessaoProposta(q, body.sessao);
  const { estado, k } = await estadoProposta(c, q);
  if (estado !== "aceita") throw new Erro(409, "Esta proposta não está disponível para contratação");
  const { vendedor, t, campos } = await contextoProposta(c, q);
  if (!t) throw new Erro(409, "Proposta indisponível. Fale com o vendedor.");

  const dados: Dados = {};
  for (const cp of campos.filter((x) => !campoComercial(x))) {
    const v = (body.dados ?? {})[cp.chave];
    dados[cp.chave] = v == null ? "" : String(v).slice(0, 2000);
  }
  // valores e condições vêm do que foi aceito, nunca do navegador
  Object.assign(dados, q.aceite_termos?.termos ?? termosDe(campos, q));
  const erros = validarDados(campos, dados);
  if (Object.keys(erros).length) return json({ erro: "Dados inválidos", erros }, 422);

  const dono = vendedor?.profile_id ?? q.created_by;
  if (!dono) throw new Erro(409, "Proposta sem vendedor responsável. Fale com quem enviou a proposta.");
  const novo = !k;
  const r = await gravarContrato(c, t, campos, dados, k, dono, q.id);
  if (r.faltando.length || r.pendencias_modelo.length) throw new Erro(409, "O contrato não pôde ser gerado. Fale com o vendedor.");
  await c.db.from("comercial_cotacoes").update({ contrato_id: r.contrato.id }).eq("id", q.id);
  if (novo) {
    await evento(c, r.contrato.id, "proposta_aceita", `Contrato gerado pela proposta ${numeroCotacao(q)}, aceita pelo cliente em ${dataBR(q.aceite_em)} (confirmação por ${q.aceite_canal === "whatsapp" ? "WhatsApp" : "e-mail"})`, {
      dados: { cotacao_id: q.id, aceite_em: q.aceite_em, aceite_contato: q.aceite_contato },
    });
  }
  const kt = t.contratada ?? {};
  return json({
    contrato: {
      numero: r.contrato.numero,
      titulo: r.contrato.titulo,
      conteudo_html: r.contrato.conteudo_html,
      trust_codigo: r.contrato.trust_codigo,
    },
    timbre: {
      logo_url: t.logo_url ?? null,
      linhas: [kt.razao_social, kt.cnpj ? `CNPJ ${mascarar("cnpj", kt.cnpj)}` : "", kt.endereco].filter(Boolean),
    },
  });
}

/** PDF gerado na página do cliente: guarda, abre a assinatura e devolve o link. */
async function acaoPropPdf(c: Ctx, body: Row) {
  const q = await propostaPorToken(c, body.token);
  await exigirSessaoProposta(q, body.sessao);
  const { estado, k } = await estadoProposta(c, q);
  if (estado !== "aceita" || !k || k.status !== "rascunho") throw new Erro(409, "Esta proposta não está disponível para contratação");
  await guardarPdf(c, k, String(body.pdf_base64 ?? ""));
  const { data: atual } = await c.db.from("contratos").select("*").eq("id", k.id).single();
  const whatsapp = (q.proposta_canais ?? []).includes("whatsapp") && soDigitos(q.cliente_telefone).length === 11;
  const r = await abrirAssinatura(c, atual, { email: null, telefone: whatsapp ? q.cliente_telefone : null, whatsapp }, true);
  return json({ ok: true, assinatura_token: r.token });
}

// ---------------------------------------------------------------------------
// Roteador
// ---------------------------------------------------------------------------
const PUBLICAS: Record<string, (c: Ctx, b: Row) => Promise<Response>> = {
  pub_abrir: acaoPubAbrir,
  pub_solicitar_codigo: acaoPubSolicitarCodigo,
  pub_assinar: acaoPubAssinar,
  pub_recusar: acaoPubRecusar,
  prop_abrir: acaoPropAbrir,
  prop_codigo: acaoPropCodigo,
  prop_confirmar: acaoPropConfirmar,
  prop_recusar: acaoPropRecusar,
  prop_dados: acaoPropDados,
  prop_pdf: acaoPropPdf,
};
const INTERNAS: Record<string, (c: Ctx, b: Row) => Promise<Response>> = {
  criar: acaoCriar,
  registrar_pdf: acaoRegistrarPdf,
  enviar: acaoEnviar,
  reenviar: acaoReenviar,
  corrigir_contato: acaoCorrigirContato,
  cancelar: acaoCancelar,
  url: acaoUrl,
  wa_status: acaoWaStatus,
  wa_criar_padrao: acaoWaCriarPadrao,
  prop_enviar: acaoPropEnviar,
  form_enviar: acaoFormEnviar,
  lembrete_agora: acaoLembreteAgora,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Método não permitido" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const body = (await req.json().catch(() => ({}))) as Row;
    const acao = String(body.acao ?? "");
    const c: Ctx = { db, req, ip: ipDe(req), ua: req.headers.get("user-agent")?.slice(0, 500) ?? null, uid: null, msg: novoCache() };

    if (acao === "processar") return await acaoProcessar(c);
    if (acao === "comercial_lembretes") return await acaoComercialLembretes(c);
    if (PUBLICAS[acao]) return await PUBLICAS[acao](c, body);

    const fn = INTERNAS[acao];
    if (!fn) return json({ erro: "Ação inválida" }, 400);
    const auth = req.headers.get("Authorization") ?? "";
    if (!auth.startsWith("Bearer ")) return json({ erro: "Não autenticado" }, 401);
    const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: u } = await anon.auth.getUser();
    if (!u?.user) return json({ erro: "Não autenticado" }, 401);
    c.uid = u.user.id;
    return await fn(c, body);
  } catch (e) {
    if (e instanceof Erro) return json({ erro: e.message }, e.status);
    console.error("[uonisign]", e);
    return json({ erro: "Erro interno. Tente novamente." }, 500);
  }
});
