-- Tentativi di invio del modulo "Richiedi valutazione" delle landing di quartiere
-- (richiesta di Nicola del 23/12/2026, thread "Capire perché mancano richieste di valutazione").
--
-- Prima, se l'invio a Make falliva o l'antispam bloccava il modulo, non ne restava
-- traccia da nessuna parte: qui ogni tentativo viene registrato comunque, con i dati
-- di contatto necessari per richiamare il cliente a mano se "esito" non è 'inviato_make'.
-- Scritta da api/lead-valutazione.js con la chiave pubblica (come le altre funzioni
-- serverless del sito): la sicurezza è nelle regole RLS qui sotto, non nella chiave.
create table public.moduli_tentativi (
  id bigint generated always as identity primary key,
  creato_il timestamptz not null default now(),
  pagina text not null,
  quartiere text,
  categoria text,
  cliente_nome text,
  cliente_telefono text,
  cliente_email text,
  zona text,
  messaggio text,
  marketing_consent text,
  sospetto_bot boolean not null default false,
  esito text not null check (esito in ('inviato_make', 'errore_make', 'bot_confermato')),
  dettaglio_errore text
);
create index moduli_tentativi_creato_il on public.moduli_tentativi (creato_il desc);

alter table public.moduli_tentativi enable row level security;

-- Il modulo pubblico del sito (nessuno è loggato) può solo inserire un tentativo.
create policy "moduli_tentativi: chiunque inserisce" on public.moduli_tentativi
  for insert to anon, authenticated with check (true);

-- Solo admin e manager leggono, per richiamare un cliente se un invio non è andato a buon fine.
create policy "moduli_tentativi: solo admin/manager leggono" on public.moduli_tentativi
  for select to authenticated using (public.mio_ruolo() in ('admin', 'manager'));
