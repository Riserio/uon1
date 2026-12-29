-- Uon1 Sign: o modelo "uonisign_lembrete" aprovado na Meta tem o botão em
-- https://vangard.uon1.com.br/{{1}} (sem /assinar/). O sistema mandava só o
-- código, e o cliente caía em página inexistente. "caminho" manda assinar/<código>.
-- Idempotente. Aplicar DEPOIS de publicar a edge function uonisign.
UPDATE public.uonisign_config
   SET valor = jsonb_set(valor, '{mensagens,lembrete,botao}', '"caminho"'), updated_at = now()
 WHERE chave = 'whatsapp'
   AND valor #>> '{mensagens,lembrete,template}' = 'uonisign_lembrete'
   AND valor #>> '{mensagens,lembrete,botao}' = 'token';
