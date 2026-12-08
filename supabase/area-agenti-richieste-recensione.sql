-- Area Agenti — Registro delle richieste di recensione (richiesta di Nicola del 3/12/2026).
-- Da eseguire dopo area-agenti-percorsi.sql (gestisco_percorso) e area-agenti-produttivita.sql (vedo_produttivita).
-- Ogni riga = una richiesta a un cliente concluso. Nessun dato del cliente: solo codice incarico, tipo e date.
-- Non tocca il rating, i compiti né le recensioni lette da Google.

create table public.richieste_recensione (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  codice text not null check (codice ~ '^[A-Z0-9][A-Z0-9 ./_-]{0,29}$'),
  cliente text not null check (cliente in ('venditore','acquirente','proprietario','inquilino')),
  concluso_il date not null,                    -- rogito o consegna delle chiavi
  inviata_il timestamptz not null default now(),
  promemoria_il timestamptz,                    -- uno solo, dopo 7 giorni
  chiusa_il timestamptz                         -- il cliente ha risposto o preferisce di no: niente promemoria
);
create unique index richieste_recensione_una_per_cliente on public.richieste_recensione (codice, cliente);
create index richieste_recensione_utente on public.richieste_recensione (user_id, inviata_il desc);

alter table public.richieste_recensione enable row level security;

create policy "richieste recensione: vedo le mie, il manager il suo team, l'admin tutte" on public.richieste_recensione
  for select to authenticated using (public.vedo_produttivita(user_id));
create policy "richieste recensione: registro le mie" on public.richieste_recensione
  for insert to authenticated with check (public.mio_ruolo() is not null and user_id = auth.uid());
create policy "richieste recensione: aggiorno le mie" on public.richieste_recensione
  for update to authenticated using (public.mio_ruolo() is not null and user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "richieste recensione: tolgo le mie di oggi, l'admin tutte" on public.richieste_recensione
  for delete to authenticated using (
    public.sono_admin()
    or (public.mio_ruolo() is not null and user_id = auth.uid()
        and (inviata_il at time zone 'Europe/Rome')::date = (now() at time zone 'Europe/Rome')::date));

revoke all on public.richieste_recensione from public, anon, authenticated;
grant select, insert, update, delete on public.richieste_recensione to authenticated;

-- Date e autore li mette il database; dopo l'invio si possono segnare solo promemoria e chiusura.
create or replace function public.richieste_recensione_regole() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.user_id := auth.uid();
    new.inviata_il := now();
    new.promemoria_il := null;
    new.chiusa_il := null;
    if new.concluso_il > (now() at time zone 'Europe/Rome')::date then
      raise exception 'La data del rogito o della consegna delle chiavi è nel futuro.';
    end if;
    return new;
  end if;
  new.user_id := old.user_id; new.codice := old.codice; new.cliente := old.cliente;
  new.concluso_il := old.concluso_il; new.inviata_il := old.inviata_il;
  if old.promemoria_il is not null then
    new.promemoria_il := old.promemoria_il;
  elsif new.promemoria_il is not null then
    if old.chiusa_il is not null then raise exception 'Richiesta chiusa: niente promemoria.'; end if;
    if (now() at time zone 'Europe/Rome')::date < (old.inviata_il at time zone 'Europe/Rome')::date + 7 then
      raise exception 'Il promemoria si manda dopo 7 giorni.';
    end if;
    new.promemoria_il := now();
  end if;
  if old.chiusa_il is not null then new.chiusa_il := old.chiusa_il;
  elsif new.chiusa_il is not null then new.chiusa_il := now(); end if;
  return new;
end $$;
revoke execute on function public.richieste_recensione_regole() from public, anon, authenticated;
create trigger richieste_recensione_regole before insert or update on public.richieste_recensione
  for each row execute function public.richieste_recensione_regole();

select count(*) as richieste from public.richieste_recensione;
