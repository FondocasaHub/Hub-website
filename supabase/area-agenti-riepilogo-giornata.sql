-- Area Agenti — Riepilogo serale dei contatti (funzione supabase/functions/riepilogo-giornata).
-- Ogni giorno feriale alle 21:00 ora di Roma: email al collaboratore e al suo manager di riferimento,
-- per conoscenza a info@fondocasahub.com, con i contatti del giorno da "La mia giornata" e il progressivo
-- di settimana e mese. Chi non ha compilato riceve un sollecito.
--
-- Il cron lavora in UTC: le 21 di Roma sono le 20 UTC con l'ora solare e le 19 UTC con l'ora legale.
-- Si chiama la funzione a entrambi gli orari: la funzione invia solo quando a Roma sono le 21.
select cron.schedule('riepilogo-giornata-21', '0 19,20 * * 1-5', $$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/riepilogo-giornata',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"invia"}'::jsonb,
    timeout_milliseconds := 120000)
$$);
-- Per sospendere: select cron.unschedule('riepilogo-giornata-21');
