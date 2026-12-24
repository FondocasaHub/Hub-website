-- Giorni di chiusura leggibili dall'Area Agenti (25/12/2026).
-- Applicata il 25/12/2026 con l'ok di Nicola (migrazione giorni_chiusura_lettura). Verifica fatta subito dopo:
-- da utente collegato giorno_chiuso('2027-03-29') = true, 3 righe visibili, 0 ore a Pasquetta;
-- da anonimo 0 righe; una cancellazione da utente collegato non tocca nessuna riga.
--
-- Perché: public.giorni_chiusura ha la RLS attiva e nessuna regola. Le funzioni del server
-- (riassegna_lead_scaduti, sollecita_lead_buyer: security definer) la leggono, ma chiamate dal sito
-- giorno_chiuso() e ore_aperte_da() non vedono le righe: il 25/12/2026, come utente collegato,
-- giorno_chiuso('2027-03-29') rispondeva falso (Pasquetta contata come giorno aperto).
-- Con questa regola il sito legge la tabella (src/area-agenti/oreAperte.js lo fa già) e le chiusure
-- aggiunte in futuro compaiono anche in «I miei lead» senza cambiare il codice.
--
-- Cosa cambia: solo la LETTURA, solo per gli utenti collegati. Nessuna scrittura: senza regole di
-- insert/update/delete la RLS continua a bloccarle per tutti tranne il server. Niente agli anonimi.
-- I dati sono solo giorno e motivo della chiusura, nessun dato personale.

create policy giorni_chiusura_lettura
  on public.giorni_chiusura
  for select
  to authenticated
  using (true);

-- Verifica dopo l'applicazione (deve dare: true, 3 o più, 0):
--   begin;
--   set local role authenticated;
--   select public.giorno_chiuso('2027-03-29') as pasquetta,
--          (select count(*) from public.giorni_chiusura) as righe_visibili,
--          public.ore_aperte_da('2027-03-28T10:00:00+02', '2027-03-29T12:00:00+02') as ore_a_pasquetta;
--   rollback;
--
-- Per tornare indietro:
--   drop policy giorni_chiusura_lettura on public.giorni_chiusura;
