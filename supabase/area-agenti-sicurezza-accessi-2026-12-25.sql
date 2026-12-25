-- Correzioni di sicurezza Area Agenti. Applicate il 25/12/2026 con l'ok di Nicola (migrazione area_agenti_sicurezza_accessi).
-- Non cambia nessun dato e nessun profilo esistente.

-- A. Un nuovo accesso è attivo solo con la mail @fondocasa.it. Gli altri nascono spenti: li attiva l'admin da Gestione.
alter table public.profiles alter column attivo set default false;

create or replace function public.nuovo_utente() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nome, attivo)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nome', ''),
          coalesce(lower(new.email) like '%@fondocasa.it', false));
  return new;
end $$;

-- B. Il report di un immobile passa solo da report_immobile (controlla chi sei) e dal link della proprietà.
revoke execute on function public.report_immobile_dati(bigint) from public, anon, authenticated;

-- C. Cinque regole aperte a chiunque abbia un accesso: ora serve un profilo attivo.
alter policy "valutazioni: crea chiunque autenticato" on public.valutazioni
  with check ((select public.mio_ruolo()) is not null);
alter policy "one to one impostazioni: le leggono tutti" on public.one_to_one_impostazioni
  using ((select public.mio_ruolo()) is not null);
alter policy "rubrica impostazioni: le leggono tutti" on public.rubrica_impostazioni
  using ((select public.mio_ruolo()) is not null);
alter policy "proclamazioni: le vedono tutti" on public.rubrica_proclamazioni
  using ((select public.mio_ruolo()) is not null);
alter policy giorni_chiusura_lettura on public.giorni_chiusura
  using ((select public.mio_ruolo()) is not null);

-- D. Annunci dei portali: la regola non guardava se il profilo è attivo.
alter policy annunci_portali_lettura_admin on public.annunci_portali
  using ((select public.mio_ruolo()) in ('admin', 'manager'));
