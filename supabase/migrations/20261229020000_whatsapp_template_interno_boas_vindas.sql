-- Template interno (Templates internos do WhatsApp) com o mesmo texto do modelo
-- `vangard_boas_vindas` aprovado na Meta. É a referência do texto: o envio real
-- usa o modelo da Meta. Já aplicado em produção em 28/12/2026; pode rodar de novo.
INSERT INTO public.whatsapp_templates (nome, tipo, formato, ativo, mensagem)
SELECT 'Comercial — Boas-vindas à Vangard', 'contrato', 'texto', true,
E'Olá, {nome}!\n\nBoas-vindas à Vangard! É um prazer ter {nome_associacao} como parceira.\n\nPara conhecermos melhor a associação e preparar os próximos passos do seu atendimento, precisamos que você preencha um formulário.\n\nToque no botão abaixo para começar.'
WHERE NOT EXISTS (SELECT 1 FROM public.whatsapp_templates WHERE nome = 'Comercial — Boas-vindas à Vangard');
