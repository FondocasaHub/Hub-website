-- Promemoria giornalieri dei questionari trimestrali (28/12/2026). Eseguito il 28/12/2026 con l'ok di Nicola.
create table if not exists public.promemoria_questionari (
  giorno date not null,
  profilo uuid not null references public.profiles(id) on delete cascade,
  inviato_il timestamptz not null default now(),
  primary key (giorno, profilo));
alter table public.promemoria_questionari enable row level security;
revoke all on public.promemoria_questionari from anon, authenticated;

-- Le 9 di Roma sono le 7 o le 8 UTC: la funzione lavora solo quando a Roma sono le 9.
select cron.schedule('promemoria-questionari-9', '0 7,8 * 3,6,9,12 *', $cron$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/promemoria-questionari',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"ricorda"}'::jsonb,
    timeout_milliseconds := 120000)
$cron$);
-- Per spegnere: select cron.unschedule('promemoria-questionari-9');
