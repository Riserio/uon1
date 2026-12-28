# Comercial — passos ao mover o lead

Migration: `supabase/migrations/20261228210000_comercial_passos_funil.sql`.

| Etapa (`comercial_etapas`) | Ao mover o lead |
|---|---|
| `acao = contato` | com quem falou, positivo ou não, follow-up (vai para a agenda) |
| `acao = reuniao` | dia/hora, lembretes, agenda do sistema e Google Agenda |
| `acao = proposta` | gerar e enviar agora, ou lembrete todo dia útil |
| `acao = aguardando` | lembrar o cliente da proposta: a cada quantos dias, por onde e até quantas vezes |
| `tipo = ganho` | parabéns + boas-vindas ao cliente com formulário (padrão: `comercial_funis.formulario_id`) |
| `tipo = perdido` | motivo, contato feito, produtos oferecidos, atendido no prazo |

- O comportamento de cada etapa é escolhido em Configurar funil.
- O lead só muda de etapa quando o passo é salvo (RPC `comercial_registrar_passo`,
  com as permissões do usuário). Respostas em `comercial_lead_passos`.
- Proposta enviada tira o lead da etapa `proposta` e o leva à próxima em andamento
  (gatilho `comercial_proposta_enviada_avanca`).
- O evento é criado na agenda de **quem move** o lead. Os avisos do sino vão para o
  **vendedor** (sem usuário vinculado: gerente; depois, quem registrou o último passo).
- `comercial_lembretes_diarios` roda 1x por dia útil às 08:00 (Brasília).
- Google: `google-calendar-sync` com `{ evento_id }` envia só aquele evento.
- Boas-vindas: ação `form_enviar` da função `uonisign`. Template Meta `vangard_boas_vindas`.
- Lembrete ao cliente (`comercial_lembretes_cliente`, migration `20261228233000`): cron
  `comercial-lembretes-cliente` às 09:00 em dias úteis, só se houver lembrete vencendo.
  Com proposta enviada pelo sistema usa o template já aprovado `uonisign_proposta`; sem
  ela, `vangard_lembrete_proposta` (sem link). Para sozinho: limite, proposta respondida
  ou vencida, mudança de etapa, 3 falhas seguidas.
- E-mails: `uonisign_formulario`, `uonisign_lembrete_proposta` e `uonisign_lembrete_contato`,
  editáveis em Central de Atendimento → Templates (fonte em `docs/comercial/emails`).
