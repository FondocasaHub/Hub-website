-- Aggiunge l'indirizzo dell'immobile ai tentativi di invio (richiesta di Nicola
-- del 23/12/2026, thread "Far salire la pagina del Vomero"): va conservato anche
-- quando il modulo chiede solo una zona generica, per tutte le pagine di vendita
-- e valutazione. Applicata il 23/12/2026.
alter table public.moduli_tentativi add column if not exists indirizzo text;
