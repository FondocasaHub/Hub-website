-- Area Agenti — Dashboard Immobili, notifica mutuo (01/12/2026)
-- Quando la Buyer registra un acquirente "da finanziare" parte un'email al consulente del credito
-- della scheda (Angela Chiocca, o Vincenzo Di Pinto per i suoi immobili) e allo Store Manager.
-- Poi: pubblicare la Edge Function "notifica-mutuo" (stessi secrets di notifica-immobile).

alter table public.acquirenti_immobile add column if not exists notifica_mutuo_il timestamptz;

create or replace function public.destinatari_notifica_mutuo(aid bigint) returns setof text
language sql stable security definer set search_path = public as $$
  select distinct p.email from public.acquirenti_immobile a
  join public.immobili i on i.id = a.immobile_id
  join public.profiles p on p.attivo and (p.id = i.consulente_credito_id or p.ruolo = 'admin')
  where a.id = aid and a.stato = 'da finanziare' and a.notifica_mutuo_il is null
    and public.lavoro_immobile(i.id) and p.email is not null
$$;

create or replace function public.segna_notifica_mutuo(aid bigint) returns void
language sql security definer set search_path = public as $$
  update public.acquirenti_immobile a set notifica_mutuo_il = now()
  where a.id = aid and public.lavoro_immobile(a.immobile_id)
$$;

revoke execute on function public.destinatari_notifica_mutuo(bigint), public.segna_notifica_mutuo(bigint) from public, anon;
grant execute on function public.destinatari_notifica_mutuo(bigint), public.segna_notifica_mutuo(bigint) to authenticated;
