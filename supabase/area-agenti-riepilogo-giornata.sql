-- Area Agenti — Riepilogo serale dei contatti (funzione supabase/functions/riepilogo-giornata).
-- Ogni giorno feriale alle 21:00 ora di Roma: email al collaboratore e al suo manager di riferimento,
-- per conoscenza a info@fondocasahub.com, con i contatti del giorno da "La mia giornata" e il progressivo
-- di settimana e mese. Chi non ha compilato riceve un sollecito.
--
-- Registro degli invii: la funzione manda 2 email per esecuzione (limite di CPU) e segna qui ogni
-- destinatario appena la sua email parte; il blocco successivo manda solo a chi manca (niente doppioni).
-- Le prove (azione "prova", tutto a info@) hanno un registro separato (prova = true).
create table if not exists public.riepilogo_giornata_invii (
  data       date not null,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  prova      boolean not null default false,
  esito      text not null default 'inviata',
  inviato_il timestamptz not null default now(),
  primary key (data, user_id, prova)
);
alter table public.riepilogo_giornata_invii enable row level security;
-- Nessuna policy: la gestisce solo la Edge Function (service role).
-- Controllo: select data, prova, esito, count(*) from public.riepilogo_giornata_invii group by 1, 2, 3 order by 1 desc;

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

-- 30/11/2026 (Nicola): scadenza dei dati spostata alle 22:00, riepilogo e sollecito alle 22 di Roma.
-- Le 22 di Roma sono le 21 UTC con l'ora solare e le 20 UTC con l'ora legale.
select cron.unschedule('riepilogo-giornata-21');
select cron.schedule('riepilogo-giornata-22', '0 20,21 * * 1-5', $$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/riepilogo-giornata',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"invia"}'::jsonb,
    timeout_milliseconds := 120000)
$$);
