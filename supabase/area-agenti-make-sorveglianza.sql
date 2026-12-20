-- Sorveglianza degli scenari Make (richiesta di Nicola del 20/12/2026). Applicato in Supabase il 20/12/2026.
-- Tabella con l'ultimo stato visto di ogni scenario: l'avviso parte solo quando lo stato cambia.
create table if not exists public.make_sorveglianza (
  scenario_id bigint primary key,
  nome text not null,
  attivo boolean not null,
  invalido boolean not null default false,
  coda integer not null default 0,
  visto_il timestamptz not null default now(),
  cambiato_il timestamptz not null default now()
);
alter table public.make_sorveglianza enable row level security;
revoke all on public.make_sorveglianza from anon, authenticated;

-- Controllo ogni 15 minuti (funzione make-sorveglianza). Senza il secret MAKE_API_TOKEN la funzione non fa niente.
select cron.schedule('make-sorveglianza-15m', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/make-sorveglianza',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"controlla"}'::jsonb,
    timeout_milliseconds := 60000)
$$);
