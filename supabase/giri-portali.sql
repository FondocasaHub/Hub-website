-- Controllo dei portali dei privati fatto dal Mac: un rigo per giro (Nicola, 27/12/2026). GIÀ APPLICATO in produzione.
-- Avvisi: supabase/functions/giro-portali, chiamata da pg_cron «giro-portali-controllo» (minuto 45 di ogni ora).
create table if not exists public.giri_portali (
  id bigint generated always as identity primary key,
  creato_il timestamptz not null default now(),
  sorgente text not null default 'privati-immobiliarepro',
  esito text not null check (esito in ('ok', 'errore')),
  letti integer,
  nuovi integer,
  nota text
);
create index if not exists giri_portali_creato_il on public.giri_portali (creato_il desc);
alter table public.giri_portali enable row level security;
drop policy if exists giri_portali_lettura on public.giri_portali;
create policy giri_portali_lettura on public.giri_portali for select to authenticated using (public.mio_ruolo() in ('admin', 'manager'));
