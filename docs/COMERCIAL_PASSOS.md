# Comercial — passos ao mover o lead

Migration: `supabase/migrations/20261228210000_comercial_passos_funil.sql`.

| Etapa (`comercial_etapas`) | Ao mover o lead |
|---|---|
| `acao = contato` | com quem falou, positivo ou não, follow-up (vai para a agenda) |
| `acao = reuniao` | dia/hora, lembretes, agenda do sistema e Google Agenda |
| `acao = proposta` | gerar e enviar agora, ou lembrete todo dia útil |
| `tipo = ganho` | parabéns + envio de formulário (padrão: `comercial_funis.formulario_id`) |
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
- Formulário: ação `form_enviar` da função `uonisign`. O WhatsApp usa o template Meta
  `comercial_formulario` (criar em Uon1 Sign → Mensagens → WhatsApp e aguardar aprovação).
