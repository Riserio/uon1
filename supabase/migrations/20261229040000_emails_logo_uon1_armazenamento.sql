-- Logo do UON1 no rodapé dos e-mails: sai do site e passa para o armazenamento
-- público (mesmo lugar do logo da Vangard), porque programas de e-mail não
-- carregaram a imagem servida pelo site. Aplicar só depois de o arquivo
-- app-config/marca/uon1-logo-2026.png existir. Pode rodar de novo.
UPDATE public.email_templates
   SET corpo = replace(corpo, 'https://uon1.com.br/assets/uon1-logo-CPDoIAps.png', 'https://mnoczwmqgignmylbvpgp.supabase.co/storage/v1/object/public/app-config/marca/uon1-logo-2026.png'), updated_at = now()
 WHERE corpo LIKE '%https://uon1.com.br/assets/uon1-logo-CPDoIAps.png%';
