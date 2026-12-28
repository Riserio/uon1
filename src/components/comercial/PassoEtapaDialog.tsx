import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addBusinessDays, format } from "date-fns";
import { toast } from "sonner";
import { BellRing, CalendarCheck2, CalendarPlus, FileSignature, Loader2, ThumbsDown, ThumbsUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { conectarGoogle, enviarAoGoogle, useGoogleAgenda } from "./googleAgenda";
import { MOTIVOS_PERDA, MOTIVO_CONCORRENTE, MOTIVO_OUTRO, passoDaEtapa, textoMotivo, type DadosPasso, type PassoTipo } from "./passos";
import type { ComercialEtapa, ComercialLead } from "./types";
import { formatarWhatsapp } from "./utils";
import { emailValido, mascarar, soDigitos } from "../../../supabase/functions/uonisign/modelo";
import { useContatoDaProposta } from "./LembreteCliente";

interface Props {
  /** Lead sendo movido e a etapa de destino. A etapa só muda quando o passo é salvo. */
  passo: { lead: ComercialLead; etapa: ComercialEtapa } | null;
  onFechar: () => void;
  produtos: string[];
  /** Depois de mover para a etapa da proposta escolhendo gerar agora. */
  onGerarProposta: (lead: ComercialLead) => void;
}

const LEMBRETES = [
  { min: 1440, rotulo: "1 dia antes" },
  { min: 60, rotulo: "1 hora antes" },
  { min: 30, rotulo: "30 min antes" },
  { min: 15, rotulo: "15 min antes" },
];
const INTERVALOS = [2, 3, 5, 7, 15];
const LIMITES = [3, 5, 10];
const DURACOES = [30, 60, 90, 120];
const TITULO: Record<PassoTipo, string> = {
  contato: "Como foi o contato?",
  reuniao: "Quando será a reunião?",
  proposta: "Vamos à proposta",
  aguardando: "Lembrar o cliente da proposta?",
  perdido: "Por que este lead foi cancelado?",
};
const instante = (dia: string, hora: string) => (dia && hora ? new Date(`${dia}T${hora}`) : null);

export function PassoEtapaDialog({ passo, onFechar, produtos, onGerarProposta }: Props) {
  const qc = useQueryClient();
  const tipo = passoDaEtapa(passo?.etapa);
  const lead = passo?.lead ?? null;
  const remarcando = !!passo && passo.lead.etapa_id === passo.etapa.id;

  const [dados, setDados] = useState<DadosPasso>({});
  const [followup, setFollowup] = useState<boolean | undefined>();
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("09:00");
  const [duracao, setDuracao] = useState(60);
  const [lembretes, setLembretes] = useState<number[]>([60, 15]);
  const [naAgenda, setNaAgenda] = useState(true);
  /** Evento salvo sem Google conectado: convida a vincular. */
  const [convite, setConvite] = useState<string | null>(null);
  const [conectando, setConectando] = useState(false);
  const { data: contato } = useContatoDaProposta(tipo === "aguardando" ? (lead?.id ?? null) : null);
  const { data: conta } = useGoogleAgenda(!!passo && (tipo === "contato" || tipo === "reuniao"));

  useEffect(() => {
    if (!passo) return;
    const atual = tipo === "reuniao" && remarcando && passo.lead.reuniao_em ? new Date(passo.lead.reuniao_em) : null;
    setDados(tipo === "contato" ? { com_quem: passo.lead.nome } : {});
    setFollowup(undefined);
    setDia(format(atual ?? addBusinessDays(new Date(), 1), "yyyy-MM-dd"));
    setHora(atual ? format(atual, "HH:mm") : "09:00");
    setDuracao(60);
    setLembretes([60, 15]);
    setNaAgenda(true);
    setConvite(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo]);

  // Lembrete já configurado, ou o contato usado na proposta
  useEffect(() => {
    if (tipo !== "aguardando" || !lead || !contato) return;
    const l = contato.lembrete;
    const tel = soDigitos(l?.telefone ?? contato.telefone ?? lead.whatsapp ?? "").replace(/^55(?=\d{11}$)/, "");
    const email = l?.email ?? contato.email ?? "";
    setDados({
      lembrar: l?.ativo ? true : undefined,
      cada_dias: l?.cada_dias ?? 3,
      max_envios: l?.max_envios ?? 5,
      canais: l?.canais ?? [...(tel.length === 11 ? (["whatsapp"] as const) : []), ...(email ? (["email"] as const) : [])],
      email,
      telefone: tel,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contato, tipo, lead?.id]);

  const set = (p: Partial<DadosPasso>) => setDados((d) => ({ ...d, ...p }));
  const quando = instante(dia, hora);
  const marcaData = tipo === "reuniao" || (tipo === "contato" && followup === true);

  const erro = (escolha?: DadosPasso["escolha"]): string | null => {
    if (tipo === "contato") {
      if (!dados.com_quem?.trim()) return "Informe com quem foi o contato";
      if (dados.positivo === undefined) return "Diga se o contato foi positivo";
      if (followup === undefined) return "Diga se é para agendar follow-up";
    }
    if (marcaData) {
      if (!quando || Number.isNaN(+quando)) return "Informe o dia e a hora";
      if (quando <= new Date()) return "Escolha um horário no futuro";
    }
    if (tipo === "proposta" && !escolha) return "Escolha como seguir";
    if (tipo === "aguardando") {
      if (dados.lembrar === undefined) return "Diga se é para lembrar o cliente";
      if (dados.lembrar) {
        if (!dados.canais?.length) return "Escolha WhatsApp, e-mail ou os dois";
        if (dados.canais.includes("email") && !emailValido(dados.email ?? "")) return "Informe um e-mail válido do cliente";
        if (dados.canais.includes("whatsapp") && soDigitos(dados.telefone ?? "").length !== 11) return "Informe o celular com DDD + 9 dígitos";
      }
    }
    if (tipo === "perdido") {
      if (!dados.motivo) return "Escolha o motivo do cancelamento";
      if (dados.motivo === MOTIVO_OUTRO && !dados.observacao?.trim()) return "Descreva o motivo";
      if (dados.contato_feito === undefined || dados.ofereceu_produtos === undefined || dados.no_prazo === undefined)
        return "Responda às três perguntas sobre o atendimento";
    }
    return null;
  };

  const salvar = useMutation({
    mutationFn: async (escolha?: DadosPasso["escolha"]) => {
      const e = erro(escolha);
      if (e) throw new Error(e);
      const l = lead!;
      const iso = marcaData ? quando!.toISOString() : null;
      const registro: DadosPasso = {
        ...(tipo === "aguardando" && !dados.lembrar ? { lembrar: false } : dados),
        ...(tipo === "contato" && iso ? { followup_em: iso } : {}),
        ...(tipo === "reuniao" ? { reuniao_em: iso! } : {}),
        ...(escolha ? { escolha } : {}),
      };
      const nome = l.associacao ? `${l.nome} (${l.associacao})` : l.nome;
      const evento =
        iso && (tipo === "reuniao" || naAgenda)
          ? {
              titulo: `${tipo === "reuniao" ? "Reunião" : "Follow-up"}: ${nome}`,
              descricao: [l.produto && `Produto: ${l.produto}`, l.whatsapp && `WhatsApp: ${formatarWhatsapp(l.whatsapp)}`, dados.observacao?.trim()]
                .filter(Boolean)
                .join("\n"),
              local: dados.local?.trim() || null,
              inicio: iso,
              fim: new Date(quando!.getTime() + (tipo === "reuniao" ? duracao : 30) * 60_000).toISOString(),
              tipo: tipo === "reuniao" ? "reuniao" : "lembrete",
              lembretes: tipo === "reuniao" ? lembretes : [15],
            }
          : null;
      const { data, error } = await (supabase as any).rpc("comercial_registrar_passo", {
        p_lead: l.id,
        p_etapa: passo!.etapa.id,
        p_tipo: tipo,
        p_dados: registro,
        p_followup: tipo === "contato" ? iso : null,
        p_reuniao: tipo === "reuniao" ? iso : null,
        p_motivo: tipo === "perdido" ? textoMotivo(registro) : null,
        p_evento: evento,
      });
      if (error) throw error;
      return { eventoId: data as string | null, escolha };
    },
    onSuccess: async ({ eventoId, escolha }) => {
      const l = lead!;
      qc.invalidateQueries({ queryKey: ["comercial_leads", l.funil_id] });
      qc.invalidateQueries({ queryKey: ["comercial_lead_passos", l.id] });
      qc.invalidateQueries({ queryKey: ["comercial_lead_historico", l.id] });
      qc.invalidateQueries({ queryKey: ["painel_agenda"] });
      qc.invalidateQueries({ queryKey: ["comercial_lembretes_cliente"] });
      qc.invalidateQueries({ queryKey: ["comercial_contato_proposta", l.id] });
      if (eventoId && conta === null) {
        setConvite(eventoId);
        return;
      }
      onFechar();
      toast.success(
        tipo === "reuniao" ? "Reunião marcada" : tipo === "perdido" ? "Cancelamento registrado" : tipo === "aguardando" && dados.lembrar ? `O cliente será lembrado a cada ${dados.cada_dias} dias` : escolha === "lembrar" ? "Você será lembrado todo dia útil até enviar" : "Registrado",
      );
      if (escolha === "gerar") onGerarProposta(l);
      if (eventoId && conta) {
        try {
          await enviarAoGoogle(eventoId);
          toast.success("Agendamento enviado ao Google Agenda");
        } catch {
          toast.warning("Ficou na agenda do sistema, mas não subiu para o Google. Sincronize em Agenda.");
        }
      }
    },
    onError: (e: any) => toast.error(e.message),
  });

  const conectar = async () => {
    try {
      setConectando(true);
      await conectarGoogle();
    } catch (e) {
      setConectando(false);
      toast.error((e as Error).message);
    }
  };

  const DataHora = (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">
        <Label htmlFor="passo-dia">Dia *</Label>
        <Input id="passo-dia" type="date" min={format(new Date(), "yyyy-MM-dd")} value={dia} onChange={(e) => setDia(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="passo-hora">Hora *</Label>
        <Input id="passo-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
      </div>
    </div>
  );
  const Google = conta && (
    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
      <CalendarCheck2 className="h-3.5 w-3.5 text-green-600" /> Vai também para o Google Agenda{conta.google_email ? ` (${conta.google_email})` : ""}.
    </p>
  );
  const obs = (rotulo: string, exemplo?: string) => (
    <div className="space-y-2">
      <Label htmlFor="passo-obs">{rotulo}</Label>
      <Textarea id="passo-obs" rows={2} maxLength={2000} placeholder={exemplo} value={dados.observacao ?? ""} onChange={(e) => set({ observacao: e.target.value })} />
    </div>
  );

  return (
    <Dialog open={!!passo} onOpenChange={(o) => !o && !salvar.isPending && !conectando && onFechar()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {convite ? (
          <>
            <DialogHeader>
              <DialogTitle>{tipo === "reuniao" ? "Reunião marcada" : "Follow-up agendado"}</DialogTitle>
              <DialogDescription>
                Já está na sua agenda do sistema{quando ? `, dia ${format(quando, "dd/MM 'às' HH:mm")}` : ""}.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border bg-muted/30 p-4 flex gap-3">
              <CalendarPlus className="h-6 w-6 shrink-0 text-primary" />
              <div className="text-sm space-y-1">
                <p className="font-medium">Quer vincular o seu Google Agenda?</p>
                <p className="text-muted-foreground">
                  Os lembretes passam a tocar no seu celular. Você autoriza no Google e volta para a página Agenda, com este agendamento já enviado. É só uma vez.
                </p>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={onFechar} disabled={conectando}>
                Agora não
              </Button>
              <Button onClick={conectar} disabled={conectando}>
                {conectando && <Loader2 className="animate-spin" />} Vincular Google Agenda
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{tipo && TITULO[tipo]}</DialogTitle>
              <DialogDescription>
                {lead?.nome}
                {lead?.associacao && ` · ${lead.associacao}`}
                {!remarcando && passo && ` → ${passo.etapa.nome}`}
              </DialogDescription>
            </DialogHeader>

            {tipo === "contato" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="passo-quem">Com quem foi feito o contato? *</Label>
                  <Input id="passo-quem" maxLength={200} value={dados.com_quem ?? ""} onChange={(e) => set({ com_quem: e.target.value })} />
                </div>
                <Escolha
                  rotulo="O contato foi positivo?"
                  valor={dados.positivo}
                  onChange={(v) => set({ positivo: v })}
                  opcoes={[
                    { v: true, t: "Sim, positivo", icone: <ThumbsUp className="h-4 w-4 text-green-600" /> },
                    { v: false, t: "Não", icone: <ThumbsDown className="h-4 w-4 text-destructive" /> },
                  ]}
                />
                <Escolha rotulo="Agendar follow-up?" valor={followup} onChange={setFollowup} />
                {followup && (
                  <div className="rounded-xl border p-3 space-y-3">
                    {DataHora}
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={naAgenda} onCheckedChange={setNaAgenda} /> Colocar na minha agenda
                    </label>
                    {naAgenda && Google}
                  </div>
                )}
                {obs("Observação", "O que ficou combinado")}
              </div>
            )}

            {tipo === "reuniao" && (
              <div className="space-y-4">
                {DataHora}
                <Pilulas rotulo="Duração" opcoes={DURACOES.map((d) => ({ v: d, t: d < 60 ? `${d} min` : `${d / 60}h`.replace(".5h", "h30") }))} marcada={(v) => v === duracao} onClick={(d) => setDuracao(d)} />
                <Pilulas
                  rotulo="Lembretes"
                  opcoes={LEMBRETES.map((l) => ({ v: l.min, t: l.rotulo }))}
                  marcada={(v) => lembretes.includes(v)}
                  onClick={(v) => setLembretes((ls) => (ls.includes(v) ? ls.filter((x) => x !== v) : [...ls, v].sort((a, b) => b - a)))}
                />
                <div className="space-y-2">
                  <Label htmlFor="passo-local">Local ou link</Label>
                  <Input id="passo-local" maxLength={300} placeholder="Endereço ou link da videochamada" value={dados.local ?? ""} onChange={(e) => set({ local: e.target.value })} />
                </div>
                {obs("Observação", "Pauta, participantes")}
                {Google}
              </div>
            )}

            {tipo === "proposta" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Cartao
                  icone={<FileSignature className="h-5 w-5" />}
                  titulo="Gerar e enviar agora"
                  texto="Abre a proposta com o produto do lead. Você confere os valores e envia por WhatsApp ou e-mail."
                  desabilitado={salvar.isPending}
                  onClick={() => salvar.mutate("gerar")}
                />
                <Cartao
                  icone={<BellRing className="h-5 w-5" />}
                  titulo="Enviar depois"
                  texto="Você recebe um lembrete todo dia útil, às 8h, até a proposta sair."
                  desabilitado={salvar.isPending}
                  onClick={() => salvar.mutate("lembrar")}
                />
              </div>
            )}

            {tipo === "aguardando" && (
              <div className="space-y-4">
                <Escolha rotulo="Enviar lembretes automáticos ao cliente?" valor={dados.lembrar} onChange={(v) => set({ lembrar: v })} />
                {dados.lembrar && (
                  <>
                    <Pilulas rotulo="A cada" opcoes={INTERVALOS.map((d) => ({ v: d, t: `${d} dias` }))} marcada={(d) => d === dados.cada_dias} onClick={(cada_dias) => set({ cada_dias })} />
                    <Pilulas rotulo="Parar depois de" opcoes={LIMITES.map((n) => ({ v: n, t: `${n} lembretes` }))} marcada={(n) => n === dados.max_envios} onClick={(max_envios) => set({ max_envios })} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(["whatsapp", "email"] as const).map((c) => {
                        const ligado = !!dados.canais?.includes(c);
                        return (
                          <div key={c} className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-medium">
                              <Switch checked={ligado} onCheckedChange={(v) => set({ canais: v ? [...(dados.canais ?? []), c] : dados.canais?.filter((x) => x !== c) })} />
                              {c === "email" ? "E-mail" : "WhatsApp"}
                            </label>
                            {c === "email" ? (
                              <Input aria-label="E-mail do cliente" type="email" placeholder="cliente@empresa.com.br" disabled={!ligado} value={dados.email ?? ""} onChange={(e) => set({ email: e.target.value })} />
                            ) : (
                              <Input aria-label="Celular do cliente" inputMode="tel" placeholder="(31) 99999-9999" disabled={!ligado} value={mascarar("celular", dados.telefone ?? "")} onChange={(e) => set({ telefone: soDigitos(e.target.value) })} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {contato?.temProposta
                        ? "O lembrete leva o link da proposta, o valor e a validade."
                        : "Este lead não tem proposta enviada pelo sistema: o lembrete vai sem link e indica o vendedor para contato."}{" "}
                      Sai às 9h, em dias úteis, e para sozinho quando o cliente responder, a proposta vencer ou o card mudar de coluna.
                    </p>
                  </>
                )}
              </div>
            )}

            {tipo === "perdido" && (
              <div className="space-y-4">
                <Pilulas rotulo="Motivo *" opcoes={MOTIVOS_PERDA.map((m) => ({ v: m, t: m }))} marcada={(m) => m === dados.motivo} onClick={(motivo) => set({ motivo })} />
                {dados.motivo === MOTIVO_CONCORRENTE && (
                  <div className="space-y-2">
                    <Label htmlFor="passo-adm">Qual administradora?</Label>
                    <Input id="passo-adm" maxLength={200} placeholder="Se souber" value={dados.administradora ?? ""} onChange={(e) => set({ administradora: e.target.value })} />
                  </div>
                )}
                {obs(dados.motivo === MOTIVO_OUTRO ? "Descreva o motivo *" : "Detalhes")}
                <Escolha rotulo="Foi feito contato com o cliente?" valor={dados.contato_feito} onChange={(v) => set({ contato_feito: v })} />
                <Escolha
                  rotulo="Os produtos foram oferecidos?"
                  valor={dados.ofereceu_produtos}
                  onChange={(v) => set({ ofereceu_produtos: v, produtos: v ? dados.produtos : undefined })}
                />
                {dados.ofereceu_produtos && produtos.length > 0 && (
                  <Pilulas
                    rotulo="Quais?"
                    opcoes={produtos.map((p) => ({ v: p, t: p }))}
                    marcada={(p) => !!dados.produtos?.includes(p)}
                    onClick={(p) => set({ produtos: dados.produtos?.includes(p) ? dados.produtos.filter((x) => x !== p) : [...(dados.produtos ?? []), p] })}
                  />
                )}
                <Escolha rotulo="O cliente foi atendido dentro do prazo?" valor={dados.no_prazo} onChange={(v) => set({ no_prazo: v })} />
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={onFechar} disabled={salvar.isPending}>
                {remarcando ? "Fechar" : "Não mover"}
              </Button>
              {tipo !== "proposta" && (
                <Button variant={tipo === "perdido" ? "destructive" : "default"} onClick={() => salvar.mutate(undefined)} disabled={salvar.isPending}>
                  {salvar.isPending && <Loader2 className="animate-spin" />}
                  {tipo === "reuniao" ? "Marcar reunião" : tipo === "perdido" ? "Cancelar lead" : tipo === "aguardando" ? "Salvar" : "Salvar contato"}
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

const pilula = (ativa: boolean) =>
  cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors", ativa ? "border-primary bg-primary/10 font-medium" : "hover:bg-muted/60");

function Escolha({
  rotulo,
  valor,
  onChange,
  opcoes = [
    { v: true, t: "Sim" },
    { v: false, t: "Não" },
  ],
}: {
  rotulo: string;
  valor: boolean | undefined;
  onChange: (v: boolean) => void;
  opcoes?: { v: boolean; t: string; icone?: ReactNode }[];
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="space-y-2">
      <p className="text-sm font-medium">{rotulo} *</p>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button key={o.t} type="button" role="radio" aria-checked={valor === o.v} onClick={() => onChange(o.v)} className={pilula(valor === o.v)}>
            {o.icone} {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

function Pilulas<T extends string | number>({
  rotulo,
  opcoes,
  marcada,
  onClick,
}: {
  rotulo: string;
  opcoes: { v: T; t: string }[];
  marcada: (v: T) => boolean;
  onClick: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={rotulo} className="space-y-2">
      <p className="text-sm font-medium">{rotulo}</p>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button key={o.v} type="button" aria-pressed={marcada(o.v)} onClick={() => onClick(o.v)} className={pilula(marcada(o.v))}>
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

function Cartao({ icone, titulo, texto, desabilitado, onClick }: { icone: ReactNode; titulo: string; texto: string; desabilitado: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={desabilitado}
      onClick={onClick}
      className="rounded-xl border p-4 text-left space-y-2 transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-50"
    >
      <span className="text-primary">{icone}</span>
      <span className="block text-sm font-semibold">{titulo}</span>
      <span className="block text-xs text-muted-foreground">{texto}</span>
    </button>
  );
}
