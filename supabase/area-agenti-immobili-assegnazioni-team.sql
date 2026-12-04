-- Area Agenti — Dashboard Immobili, assegnazione Buyer e Credito (01/12/2026)
-- Prima la Buyer era "il primo profilo buyer del team per data di creazione" e il Credito
-- "il primo profilo credito_store": con i ruoli extra di Nicola Nigido (Store Manager) vinceva lui.
-- Nuova regola, in quest'ordine:
--   a) Buyer / Credito indicati da Vendilo nella richiesta (dati.vendilo_buyer_id / dati.vendilo_credito_id);
--   b) Credito: il Listing stesso se è consulente del credito (es. Vincenzo Di Pinto per i suoi immobili);
--   c) la configurazione del team (tabella team_assegnazioni, la modifica lo Store Manager);
--   d) altrimenti vuoto: la scheda mostra "Buyer non assegnata" / "Credito non assegnato".
-- Una modifica fatta a mano dalla scheda (Team Manager o Store Manager) non viene più sovrascritta.

-- CONFIGURAZIONE DEI TEAM -----------------------------------------------
create table if not exists public.team_assegnazioni (
  team text primary key check (team in ('Team Nigido','Team Esposito')),
  buyer_id uuid references public.profiles(id),
  consulente_credito_id uuid references public.profiles(id),
  aggiornato_il timestamptz not null default now(),
  aggiornato_da uuid default auth.uid() references public.profiles(id)
);
alter table public.team_assegnazioni enable row level security;
drop policy if exists team_assegnazioni_leggi on public.team_assegnazioni;
create policy team_assegnazioni_leggi on public.team_assegnazioni
  for select to authenticated using (public.mio_ruolo() is not null);
drop policy if exists team_assegnazioni_scrivi on public.team_assegnazioni;
create policy team_assegnazioni_scrivi on public.team_assegnazioni
  for all to authenticated using (public.sono_admin()) with check (public.sono_admin());
grant select, insert, update on public.team_assegnazioni to authenticated;

insert into public.team_assegnazioni (team, buyer_id, consulente_credito_id) values
  ('Team Nigido',
    (select id from public.profiles where nome = 'Federica Margarido' and attivo),
    (select id from public.profiles where nome = 'Angela Chiocca' and attivo)),
  ('Team Esposito',
    (select id from public.profiles where nome = 'Angela Spavone' and attivo),
    (select id from public.profiles where nome = 'Angela Chiocca' and attivo))
on conflict (team) do nothing;

-- Nicola Nigido è Store Manager (admin): vede e gestisce tutto senza ruoli extra di Buyer o Credito.
update public.profiles set ruoli_extra = array['listing']
where nome = 'Nicola Nigido' and ruolo = 'admin';

-- MODIFICHE MANUALI -----------------------------------------------------
alter table public.immobili add column if not exists buyer_manuale boolean not null default false;
alter table public.immobili add column if not exists credito_manuale boolean not null default false;

create or replace function public.immobili_assegnazione_manuale() returns trigger
language plpgsql set search_path = public as $$
begin
  -- Solo le modifiche fatte da una persona dall'Area Agenti; script e ricalcoli girano senza utente.
  if auth.uid() is not null then
    if new.buyer_id is distinct from old.buyer_id then new.buyer_manuale := true; end if;
    if new.consulente_credito_id is distinct from old.consulente_credito_id then new.credito_manuale := true; end if;
  end if;
  return new;
end $$;
drop trigger if exists assegnazione_manuale on public.immobili;
create trigger assegnazione_manuale before update of buyer_id, consulente_credito_id on public.immobili
  for each row execute function public.immobili_assegnazione_manuale();

-- REGOLA ----------------------------------------------------------------
create or replace function public.buyer_per_immobile(p_team text, p_vendilo uuid default null) returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select id from public.profiles where id = p_vendilo and attivo),
    (select t.buyer_id from public.team_assegnazioni t join public.profiles p on p.id = t.buyer_id and p.attivo where t.team = p_team))
$$;

create or replace function public.credito_per_immobile(p_team text, p_listing uuid, p_vendilo uuid default null) returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select id from public.profiles where id = p_vendilo and attivo),
    (select id from public.profiles where id = p_listing and attivo and ruolo <> 'admin'
       and (ruolo = 'credito' or 'credito' = any(ruoli_extra) or 'credito_store' = any(ruoli_extra))),
    (select t.consulente_credito_id from public.team_assegnazioni t join public.profiles p on p.id = t.consulente_credito_id and p.attivo where t.team = p_team))
$$;
revoke execute on function public.buyer_per_immobile(text, uuid), public.credito_per_immobile(text, uuid, uuid) from public, anon, authenticated;

create or replace function public.immobile_da_richiesta(r public.richieste_marketing) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  iid bigint;
  d jsonb := r.dati;
  numero constant text := '^\d+(\.\d+)?$';
  uuid_re constant text := '^[0-9a-fA-F-]{36}$';
  v_buyer uuid := case when d ->> 'vendilo_buyer_id' ~ uuid_re then (d ->> 'vendilo_buyer_id')::uuid end;
  v_credito uuid := case when d ->> 'vendilo_credito_id' ~ uuid_re then (d ->> 'vendilo_credito_id')::uuid end;
begin
  select id into iid from public.immobili
  where lower(trim(riferimento_vendilo)) = lower(trim(r.codice_annuncio))
    and regexp_replace(lower(indirizzo), '[^a-z0-9]', '', 'g') = regexp_replace(lower(r.indirizzo), '[^a-z0-9]', '', 'g')
    and stato in ('attivo','in trattativa')
  order by id desc limit 1;

  if iid is null then
    insert into public.immobili (richiesta_id, riferimento_vendilo, indirizzo, zona, team, contratto, tipologia,
      prezzo, mq, locali, classe_en, listing_id, buyer_id, consulente_credito_id)
    values (r.id, trim(r.codice_annuncio), r.indirizzo, d ->> 'zona', r.agente_team, d ->> 'contratto', d ->> 'tipologia',
      case when d ->> 'prezzo' ~ numero then (d ->> 'prezzo')::numeric end,
      case when d ->> 'mq' ~ numero then (d ->> 'mq')::numeric end,
      case when d ->> 'locali' ~ numero then (d ->> 'locali')::numeric end,
      d ->> 'classe_en', r.utente,
      public.buyer_per_immobile(r.agente_team, v_buyer),
      public.credito_per_immobile(r.agente_team, r.utente, v_credito))
    returning id into iid;
  end if;

  insert into public.documenti_immobile (immobile_id, tipo, bucket, file, nome, dimensione, caricato_da)
  select iid,
    case a ->> 'tipo' when 'pratica' then 'pratica edilizia' when 'relazione' then 'relazione tecnica'
      when 'foto' then 'foto' when 'video' then 'video' when 'planimetria' then 'planimetria' else 'altro' end,
    'richieste', a ->> 'percorso', a ->> 'nome', (a ->> 'dimensione')::bigint, r.utente
  from jsonb_array_elements(r.allegati) a
  on conflict (bucket, file) do nothing;

  return iid;
end $$;
revoke execute on function public.immobile_da_richiesta(public.richieste_marketing) from public, anon, authenticated;

-- RICALCOLO DELLE SCHEDE ESISTENTI --------------------------------------
-- select * from public.ricalcola_assegnazioni(false);  -- prova, non salva
-- select * from public.ricalcola_assegnazioni(true);   -- applica (salta le schede modificate a mano)
create or replace function public.ricalcola_assegnazioni(applica boolean default false)
returns table (id bigint, scheda text, team text, buyer_attuale text, buyer_nuovo text,
               credito_attuale text, credito_nuovo text, saltata text)
language plpgsql security definer set search_path = public as $$
begin
  return query
  with calcolo as (
    select i.id, i.riferimento_vendilo || ' · ' || i.indirizzo as scheda, i.team, i.buyer_id, i.consulente_credito_id,
      i.buyer_manuale, i.credito_manuale,
      case when i.buyer_manuale then i.buyer_id else public.buyer_per_immobile(i.team) end as nb,
      case when i.credito_manuale then i.consulente_credito_id else public.credito_per_immobile(i.team, i.listing_id) end as nc
    from public.immobili i
  )
  select c.id, c.scheda, c.team,
    (select nome from public.profiles where profiles.id = c.buyer_id), (select nome from public.profiles where profiles.id = c.nb),
    (select nome from public.profiles where profiles.id = c.consulente_credito_id), (select nome from public.profiles where profiles.id = c.nc),
    nullif(concat_ws(', ', case when c.buyer_manuale then 'buyer a mano' end, case when c.credito_manuale then 'credito a mano' end), '')
  from calcolo c order by c.id;

  if applica then
    update public.immobili i set
      buyer_id = case when i.buyer_manuale then i.buyer_id else public.buyer_per_immobile(i.team) end,
      consulente_credito_id = case when i.credito_manuale then i.consulente_credito_id else public.credito_per_immobile(i.team, i.listing_id) end
    where (not i.buyer_manuale and i.buyer_id is distinct from public.buyer_per_immobile(i.team))
       or (not i.credito_manuale and i.consulente_credito_id is distinct from public.credito_per_immobile(i.team, i.listing_id));
  end if;
end $$;
revoke execute on function public.ricalcola_assegnazioni(boolean) from public, anon, authenticated;

-- NOTIFICHE "NUOVO IMMOBILE" ----------------------------------------------
-- Store Manager: tutte le schede di tutti i team. Team Manager e Buyer: quelle del proprio team.
create or replace function public.destinatari_notifica_immobile(iid bigint) returns setof text
language sql stable security definer set search_path = public as $$
  select distinct p.email from public.profiles p
  join public.immobili i on i.id = iid
  where p.attivo and public.vedo_immobile(iid)
    and (p.ruolo = 'admin'
      or (p.team = i.team and (p.ruolo = 'manager' or p.livello = 'buyer' or 'buyer' = any(p.ruoli_extra)))
      or p.id = i.buyer_id)
$$;
