import { useMemo } from "react";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EnviarFormulario } from "./EnviarFormulario";
import type { ComercialLead } from "./types";

const CORES = ["#FF5515", "#362b87", "#16a34a", "#f59e0b", "#3b82f6"];

/** Negócio fechado: parabéns com confete (sem animação para quem pede menos movimento) e formulário para o cliente. */
export function ParabensDialog({
  lead,
  festa,
  vendedor,
  formularioPadrao,
  emailSugerido,
  onFechar,
}: {
  lead: ComercialLead | null;
  /** false = só o envio do formulário (aberto pelo lead já fechado). */
  festa: boolean;
  vendedor: string | null;
  formularioPadrao: string | null;
  emailSugerido: string;
  onFechar: () => void;
}) {
  const confetes = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        backgroundColor: CORES[i % CORES.length],
        width: 6 + Math.random() * 6,
        height: 8 + Math.random() * 8,
        animationDelay: `${Math.random() * 0.8}s`,
        animationDuration: `${2 + Math.random() * 1.6}s`,
      })),
    // novo sorteio a cada negócio
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lead?.id],
  );
  return (
    <Dialog open={!!lead} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-x-hidden overflow-y-auto text-center">
        {festa && (
          <>
            <style>{`@keyframes confete{0%{transform:translateY(-30px) rotate(0);opacity:1}100%{transform:translateY(460px) rotate(680deg);opacity:0}}`}</style>
            <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
              {confetes.map((c, i) => (
                <span key={i} className="absolute top-0 rounded-[2px]" style={{ ...c, opacity: 0, animationName: "confete", animationTimingFunction: "ease-in", animationFillMode: "forwards" }} />
              ))}
            </div>
            <div className="mx-auto mt-2 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
              <Trophy className="h-8 w-8 text-green-600" />
            </div>
          </>
        )}
        <DialogTitle className={festa ? "text-2xl" : undefined}>
          {festa ? `Parabéns${vendedor ? `, ${vendedor.split(" ")[0]}` : ""}!` : "Boas-vindas à Vangard"}
        </DialogTitle>
        <DialogDescription className={festa ? "text-base" : undefined}>
          {festa && "Negócio fechado com "}
          <strong className="text-foreground">{lead?.nome}</strong>
          {lead?.associacao && ` (${lead.associacao})`}
          {festa && "."}
        </DialogDescription>
        {lead && <EnviarFormulario key={lead.id} lead={lead} formularioPadrao={formularioPadrao} emailSugerido={emailSugerido} />}
        <Button variant="outline" className="mx-auto" onClick={onFechar}>
          Fechar
        </Button>
      </DialogContent>
    </Dialog>
  );
}
