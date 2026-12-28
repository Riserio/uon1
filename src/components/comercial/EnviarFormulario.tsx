import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Copy, Loader2, Mail, MessageCircle, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { uonisign } from "@/lib/uonisign/api";
import { urlPublica } from "@/lib/trust";
import { emailValido, mascarar, soDigitos } from "../../../supabase/functions/uonisign/modelo";
import type { ComercialLead } from "./types";
import { linkWhatsapp } from "./utils";

export function useFormulariosPublicados(ativo: boolean) {
  return useQuery({
    queryKey: ["formularios_publicados"],
    enabled: ativo,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("formularios").select("id, titulo, slug").eq("status", "publicado").order("titulo");
      if (error) throw error;
      return data;
    },
  });
}

interface Props {
  lead: ComercialLead;
  formularioPadrao: string | null;
  emailSugerido: string;
}

/** Boas-vindas ao cliente com o link de um formulário publicado, por WhatsApp e e-mail. */
export function EnviarFormulario({ lead, formularioPadrao, emailSugerido }: Props) {
  const qc = useQueryClient();
  const { data: formularios = [] } = useFormulariosPublicados(true);
  const [formularioId, setFormularioId] = useState("");
  const [porWhats, setPorWhats] = useState(true);
  const [porEmail, setPorEmail] = useState(true);
  const [email, setEmail] = useState(emailSugerido);
  const [celular, setCelular] = useState("");
  const [resultado, setResultado] = useState<{ email: boolean | null; whatsapp: boolean | null; erro_whatsapp?: string | null } | null>(null);

  useEffect(() => {
    const d = soDigitos(lead.whatsapp ?? "");
    setCelular(d.length === 13 && d.startsWith("55") ? d.slice(2) : d);
  }, [lead.id, lead.whatsapp]);

  const escolhido = formularios.find((f) => f.id === (formularioId || formularioPadrao));
  const link = escolhido ? `${urlPublica()}/f/${escolhido.slug}` : "";

  const enviar = useMutation({
    mutationFn: async () => {
      if (!escolhido) throw new Error("Escolha o formulário");
      if (!porWhats && !porEmail) throw new Error("Escolha WhatsApp, e-mail ou os dois");
      if (porEmail && !emailValido(email)) throw new Error("Informe um e-mail válido do cliente");
      if (porWhats && soDigitos(celular).length !== 11) throw new Error("Informe o celular com DDD + 9 dígitos");
      return uonisign.formEnviar({
        lead_id: lead.id,
        formulario_id: escolhido.id,
        email: porEmail ? email.trim() : "",
        telefone: soDigitos(celular),
        whatsapp: porWhats,
      });
    },
    onSuccess: (r) => {
      setResultado(r);
      qc.invalidateQueries({ queryKey: ["comercial_lead_passos", lead.id] });
      if (r.ok) toast.success("Boas-vindas enviadas ao cliente");
      else toast.error("As boas-vindas não foram enviadas");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const manual = linkWhatsapp(celular);
  const texto = `Olá, ${lead.nome}! Boas-vindas à Vangard! Para conhecermos melhor a associação, preencha este formulário: ${link}`;

  return (
    <div className="rounded-xl border p-4 space-y-4 text-left">
      <div className="space-y-2">
        <p className="text-sm font-semibold">Boas-vindas ao cliente</p>
        <p className="text-xs text-muted-foreground">Mensagem de boas-vindas à Vangard com um formulário para conhecermos melhor a associação.</p>
        <Label>Formulário</Label>
        <Select value={escolhido?.id ?? ""} onValueChange={(v) => { setFormularioId(v); setResultado(null); }}>
          <SelectTrigger className="[&>span]:truncate">
            <SelectValue placeholder="Escolha o formulário" />
          </SelectTrigger>
          <SelectContent>
            {formularios.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.titulo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <Switch checked={porWhats} onCheckedChange={setPorWhats} /> <MessageCircle className="h-4 w-4 text-green-600" /> WhatsApp
          </label>
          <Input aria-label="Celular do cliente" inputMode="tel" placeholder="(31) 99999-9999" disabled={!porWhats} value={mascarar("celular", celular)} onChange={(e) => setCelular(soDigitos(e.target.value))} />
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <Switch checked={porEmail} onCheckedChange={setPorEmail} /> <Mail className="h-4 w-4 text-blue-600" /> E-mail
          </label>
          <Input aria-label="E-mail do cliente" type="email" placeholder="cliente@empresa.com.br" disabled={!porEmail} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      {resultado && (
        <div className="space-y-1 text-sm" aria-live="polite">
          {resultado.email !== null && <Entrega ok={resultado.email} canal="E-mail" />}
          {resultado.whatsapp !== null && <Entrega ok={resultado.whatsapp} canal="WhatsApp" motivo={resultado.erro_whatsapp} />}
          {resultado.whatsapp === false && manual && (
            <Button asChild size="sm" variant="outline">
              <a href={`${manual}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Enviar pelo meu WhatsApp
              </a>
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" size="sm" disabled={!link} onClick={() => navigator.clipboard.writeText(link).then(() => toast.success("Link copiado"))}>
          <Copy /> Copiar link
        </Button>
        <Button size="sm" disabled={!escolhido || enviar.isPending} onClick={() => enviar.mutate()}>
          {enviar.isPending ? <Loader2 className="animate-spin" /> : <Send />} {resultado ? "Enviar de novo" : "Enviar boas-vindas"}
        </Button>
      </div>
    </div>
  );
}

const Entrega = ({ ok, canal, motivo }: { ok: boolean; canal: string; motivo?: string | null }) => (
  <p className={ok ? "flex items-center gap-1.5 text-green-700" : "text-destructive"}>
    {ok ? <CheckCircle2 className="h-4 w-4" /> : null}
    {ok ? `${canal} enviado` : `${canal} não enviado${motivo ? `: ${motivo}` : ""}`}
  </p>
);
