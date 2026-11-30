-- Porta dei contatti di FC (30/11/2026, proposta Sensoria)
-- Una tabella sola per i contatti che arrivano da: pagina dei regali (/vendo e i prossimi), modulo dei siti degli
-- immobili (prima FC 7 sul server di Sensoria), ManyChat (Instagram e Facebook, prima FC 8) e WhatsApp.
-- La scrive SOLO la Edge Function "contatti" (service role): nessun accesso da browser, nemmeno in lettura.
-- Da eseguire una volta nel SQL Editor di Supabase.
--
-- Divisione in due (Jgio, 30/11/2026):
--   marketing   = ha dato un consenso (WhatsApp e/o email): può ricevere HUB 24, novità e proposte;
--   da_chiamare = ha CHIESTO di essere richiamato (valutazione, modulo di un immobile, numero lasciato in chat).
-- Chi non è in nessuna delle due ha chiesto solo il regalo: riceve quello e basta (niente email, WhatsApp o chiamate
-- commerciali).

create table if not exists public.contatti (
  id                     bigint generated always as identity primary key,
  creato_il              timestamptz not null default now(),
  fonte                  text not null check (fonte in ('regalo','sito-immobile','social','whatsapp')),
  canale                 text,                 -- sito, instagram, facebook, whatsapp, tiktok
  regalo                 text,                 -- vendo, agenzia, zero… (pagina dei regali)
  codice_richiesta       text,                 -- le 4 cifre del messaggio WhatsApp «VENDO 4768»
  immobile               text,                 -- codice SH-NN o slug del sito dell'immobile
  parola                 text,                 -- parola ManyChat (DIAZ, SALIERI…)
  nome                   text,
  telefono               text,                 -- come scritto nel modulo (E.164)
  telefono_whatsapp      text,                 -- il numero da cui è arrivato il messaggio: verificato
  email                  text,
  zona                   text,                 -- via o quartiere della casa (chi chiede la valutazione)
  risposte               jsonb,                -- altre risposte del modulo (quando, mutuo, temperatura…)
  consenso_whatsapp_il   timestamptz,          -- novità e proposte su WhatsApp
  consenso_email_il      timestamptz,          -- HUB 24 e proposte per email (poi doppio opt-in di hub24-newsletter)
  testo_consensi         text,                 -- versione dei testi mostrati (es. vendo-2026-11-30)
  revocato_il            timestamptz,          -- ha scritto STOP o chiesto di non ricevere più niente
  marketing              boolean generated always as
                           ((consenso_whatsapp_il is not null or consenso_email_il is not null)) stored,
  da_chiamare            boolean not null default false,
  chiamato_il            timestamptz,
  esito_chiamata         text,
  whatsapp_verificato_il timestamptz,
  regalo_inviato_il      timestamptz,
  agente                 text,
  utm                    jsonb,
  pagina                 text,
  ip_hash                text,                 -- solo per il limite di invii, mai l'indirizzo IP in chiaro
  prova                  boolean not null default false
);

create index if not exists contatti_codice_idx on public.contatti (codice_richiesta) where codice_richiesta is not null;
create index if not exists contatti_telefono_idx on public.contatti (telefono);
create index if not exists contatti_ip_idx on public.contatti (ip_hash, creato_il);

alter table public.contatti enable row level security;
-- Nessuna policy: anon e utenti autenticati non leggono né scrivono.

-- Le due liste. security_invoker + revoke: le viste non scavalcano la RLS e non escono dall'API pubblica.
create or replace view public.contatti_da_chiamare with (security_invoker = true) as
  select id, creato_il, fonte, regalo, immobile, parola, nome, telefono, telefono_whatsapp, email, zona, risposte, agente
  from public.contatti
  where da_chiamare and chiamato_il is null and not prova and revocato_il is null
  order by creato_il desc;

create or replace view public.contatti_marketing with (security_invoker = true) as
  select id, creato_il, fonte, regalo, nome, coalesce(telefono_whatsapp, telefono) as telefono, email,
         consenso_whatsapp_il, consenso_email_il, testo_consensi
  from public.contatti
  where marketing and not prova and revocato_il is null
  order by creato_il desc;

revoke all on public.contatti_da_chiamare from anon, authenticated;
revoke all on public.contatti_marketing from anon, authenticated;

-- Per guardarle dal SQL Editor:
--   select * from public.contatti_da_chiamare;
--   select * from public.contatti_marketing;
-- Segnare una chiamata fatta:
--   update public.contatti set chiamato_il = now(), esito_chiamata = 'appuntamento' where id = …;
