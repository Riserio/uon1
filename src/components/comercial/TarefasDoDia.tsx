import { useMemo, type ReactNode } from "react";
import { format, isSameDay } from "date-fns";
import { CalendarClock, FileText, PhoneCall } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tarefasDoDia } from "./passos";
import type { ComercialEtapa, ComercialLead } from "./types";

/** O que pede ação hoje no funil. Calculado dos leads já carregados: não consulta o banco. */
export function TarefasDoDia({ leads, etapas, onAbrir }: { leads: ComercialLead[]; etapas: ComercialEtapa[]; onAbrir: (l: ComercialLead) => void }) {
  const t = useMemo(() => tarefasDoDia(leads, etapas), [leads, etapas]);
  const hora = (iso: string) => (isSameDay(new Date(iso), new Date()) ? format(new Date(iso), "HH:mm") : format(new Date(iso), "dd/MM HH:mm"));
  const grupos: { chave: string; icone: ReactNode; rotulo: (n: number) => string; itens: ComercialLead[]; detalhe: (l: ComercialLead) => string }[] = [
    {
      chave: "reunioes",
      icone: <CalendarClock className="h-4 w-4 text-violet-600" />,
      rotulo: (n) => (n === 1 ? "reunião hoje" : "reuniões hoje"),
      itens: t.reunioes,
      detalhe: (l) => hora(l.reuniao_em!),
    },
    {
      chave: "followups",
      icone: <PhoneCall className="h-4 w-4 text-blue-600" />,
      rotulo: (n) => (n === 1 ? "follow-up para fazer" : "follow-ups para fazer"),
      itens: t.followups,
      detalhe: (l) => hora(l.proximo_contato_em!),
    },
    {
      chave: "propostas",
      icone: <FileText className="h-4 w-4 text-amber-600" />,
      rotulo: (n) => (n === 1 ? "proposta a enviar" : "propostas a enviar"),
      itens: t.propostas,
      detalhe: (l) => `desde ${format(new Date(l.etapa_alterada_em), "dd/MM")}`,
    },
  ].filter((g) => g.itens.length > 0);
  if (grupos.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">Para hoje:</span>
      {grupos.map((g) => (
        <Popover key={g.chave}>
          <PopoverTrigger asChild>
            <button type="button" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm hover:bg-muted/60">
              {g.icone} <b className="tabular-nums">{g.itens.length}</b> {g.rotulo(g.itens.length)}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-80 p-1 max-h-80 overflow-y-auto">
            {g.itens.map((l) => (
              <button key={l.id} type="button" onClick={() => onAbrir(l)} className="w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted/60">
                <span className="min-w-0">
                  <span className="block font-medium truncate">{l.nome}</span>
                  {l.associacao && <span className="block text-xs text-muted-foreground truncate">{l.associacao}</span>}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{g.detalhe(l)}</span>
              </button>
            ))}
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
