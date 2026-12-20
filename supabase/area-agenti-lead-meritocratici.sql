-- Distribuzione meritocratica dei lead (Nicola, 9/12/2026).
--
-- Regole decise da Nicola:
--   listing (Vendo casa, valutazioni, Zero Vincoli 60) → agenti new, junior, senior e lo store manager, in base al rating
--   buyer   (Cerca casa)                               → i buyer agent (oggi uno per team), in base al rating
--   mutuo                                              → sempre la stessa persona (oggi Angela Chiocca)
--   ogni lead arriva in copia allo store, na.vomero@fondocasa.it (lo aggiunge lo scenario Make).
--
-- «In base al rating» = quote: nel mese ognuno riceve una parte dei lead proporzionale al suo rating del MESE PRECEDENTE
-- (stesso calcolo della classifica dell'Area Agenti). Ogni lead va a chi è più indietro rispetto alla sua quota.
-- Chi non ha rating (nessun dato nel mese) conta come RATING_MINIMO, così riceve comunque qualche lead.
-- Lo stesso lead (stessa email o telefono, stesso canale) entro 30 giorni torna alla stessa persona e non conta due volte.
-- Le prove (p_fonte con «prova») si calcolano ma non si registrano.
--
-- La chiama Make con la connessione Supabase (chiave di servizio, protetta nella connessione): POST /rest/v1/rpc/assegna_lead.

-- 1) Il calcolo del rating diventa una funzione sola, senza filtro di visibilità, non chiamabile da fuori.
--    rating_agenti (la classifica dell'Area Agenti) la usa e filtra come prima: chi vede cosa non cambia.
create or replace function public.rating_agenti_calcolo(p_dal date, p_al date)
returns table (
  user_id uuid, nome text, team text, ruolo public.ruolo, livello text,
  fatturato numeric, obiettivo numeric, p_fatturato numeric,
  recensioni int, stelle numeric, p_recensioni numeric,
  presenze jsonb, rating numeric)
language plpgsql stable security definer set search_path = public as $$
declare
  imp public.rating_impostazioni;
  giorni numeric := greatest(p_al - p_dal + 1, 1);
  mesi numeric := greatest(p_al - p_dal + 1, 1) / 30.4375;
begin
  select * into imp from public.rating_impostazioni where id = 1;
  return query
  with persone as (
    select p.id, p.nome, p.team, p.ruolo, p.livello from public.profiles p
    where p.attivo and p.ruolo in ('agente','manager','credito','admin')
  ),
  fatt as (
    select i.produttore as uid, sum(i.importo) as tot from public.incassi i
    where i.data_incasso between p_dal and p_al group by 1
  ),
  rec as (
    select r.user_id as uid, count(*)::int as n, avg(r.stelle)::numeric as media from public.recensioni_agente r
    where r.user_id is not null and r.data between p_dal and p_al group by 1
  ),
  cnt as (
    select pr.user_id as uid, e.tipo,
      count(*) filter (where pr.stato = 'presente')::int as presenti,
      count(*) filter (where pr.stato = 'ritardo')::int as ritardi,
      count(*) filter (where pr.stato = 'assente')::int as assenti,
      count(*) filter (where pr.stato = 'giustificato')::int as giustificati
    from public.presenze pr join public.presenze_eventi e on e.id = pr.evento_id
    where e.data between p_dal and p_al group by 1, 2
  ),
  pres as (
    select c.uid, jsonb_object_agg(c.tipo, jsonb_build_object(
      'presenti', c.presenti, 'ritardi', c.ritardi, 'assenti', c.assenti, 'giustificati', c.giustificati,
      'punti', case when c.presenti + c.ritardi + c.assenti > 0
        then round(100.0 * (c.presenti + 0.5 * c.ritardi) / (c.presenti + c.ritardi + c.assenti), 1) end)) as j
    from cnt c group by c.uid
  ),
  base as (
    select pe.id, pe.nome, pe.team, pe.ruolo, pe.livello,
      coalesce(f.tot, 0) as fatturato,
      o.obiettivo_annuo as obiettivo,
      case when coalesce(o.obiettivo_annuo, 0) > 0
        then least(100, round(100.0 * coalesce(f.tot, 0) / (o.obiettivo_annuo * giorni / 365), 1)) end as p_fatturato,
      coalesce(r.n, 0) as recensioni,
      round(r.media, 2) as stelle,
      case when coalesce(r.n, 0) = 0 then 0
           when imp.recensioni_mese * mesi <= 0 then round(100.0 * r.media / 5, 1)
           else round(50.0 * least(1, r.n / (imp.recensioni_mese * mesi)) + 50.0 * r.media / 5, 1) end as p_recensioni,
      coalesce(pr.j, '{}'::jsonb) as presenze
    from persone pe
    left join fatt f on f.uid = pe.id
    left join public.produttivita_obiettivi o on o.user_id = pe.id
    left join rec r on r.uid = pe.id
    left join pres pr on pr.uid = pe.id
  )
  select b.id, b.nome, b.team, b.ruolo, b.livello, b.fatturato, b.obiettivo, b.p_fatturato,
    b.recensioni, b.stelle, b.p_recensioni, b.presenze,
    (select case when sum(w.peso) > 0 then round(sum(w.peso * w.punti) / sum(w.peso), 1) end
       from (select (kv.value)::numeric as peso,
                    case kv.key when 'fatturato' then b.p_fatturato
                                when 'recensioni' then b.p_recensioni
                                else (b.presenze -> kv.key ->> 'punti')::numeric end as punti
             from jsonb_each_text(imp.pesi) kv) w
      where w.punti is not null and w.peso > 0) as rating
  from base b
  order by 13 desc nulls last, 2;
end $$;
revoke execute on function public.rating_agenti_calcolo(date, date) from public, anon, authenticated;

create or replace function public.rating_agenti(p_dal date, p_al date)
returns table (
  user_id uuid, nome text, team text, ruolo public.ruolo, livello text,
  fatturato numeric, obiettivo numeric, p_fatturato numeric,
  recensioni int, stelle numeric, p_recensioni numeric,
  presenze jsonb, rating numeric)
language sql stable security definer set search_path = public as $$
  select c.* from public.rating_agenti_calcolo(p_dal, p_al) c
  where public.vedo_produttivita(c.user_id)
  order by c.rating desc nulls last, c.nome;
$$;
revoke execute on function public.rating_agenti(date, date) from public, anon;
grant execute on function public.rating_agenti(date, date) to authenticated;

-- 2) Le regole dei canali: chi partecipa e come.
create table if not exists public.lead_canali (
  canale text primary key,                       -- listing | buyer | mutuo
  modo text not null check (modo in ('rating', 'fisso')),
  livelli text[],                                -- per «rating»: i livelli (profiles.livello) che partecipano
  fisso_user uuid references public.profiles(id),-- per «fisso»: chi riceve sempre
  rating_minimo numeric not null default 10,     -- rating usato per chi non ne ha uno
  note text,
  aggiornato_il timestamptz not null default now()
);
alter table public.lead_canali enable row level security;
drop policy if exists lead_canali_admin on public.lead_canali;
create policy lead_canali_admin on public.lead_canali for all to authenticated
  using (public.mio_ruolo() = 'admin') with check (public.mio_ruolo() = 'admin');

insert into public.lead_canali (canale, modo, livelli, fisso_user, note) values
  ('listing', 'rating', array['new','junior','senior','team_manager','store_manager'], null, 'Vendo casa, valutazioni, Zero Vincoli 60'),
  ('buyer',   'rating', array['buyer'], null, 'Cerca casa: i buyer agent dei due team'),
  ('mutuo',   'fisso',  null, (select id from public.profiles where nome = 'Angela Chiocca' and attivo limit 1), 'Tutti i lead del mutuo')
on conflict (canale) do nothing;

-- 3) Il registro delle assegnazioni (serve alle quote del mese e a non assegnare due volte lo stesso lead).
create table if not exists public.lead_assegnazioni (
  id bigint generated always as identity primary key,
  creato_il timestamptz not null default now(),
  canale text not null references public.lead_canali(canale),
  fonte text,
  user_id uuid not null references public.profiles(id),
  rating numeric,
  quota numeric,
  chiave_lead text                               -- impronta di email/telefono del lead, non il dato in chiaro
);
create index if not exists lead_assegnazioni_mese on public.lead_assegnazioni (canale, creato_il);
create index if not exists lead_assegnazioni_chiave on public.lead_assegnazioni (canale, chiave_lead, creato_il);
alter table public.lead_assegnazioni enable row level security;
drop policy if exists lead_assegnazioni_lettura on public.lead_assegnazioni;
create policy lead_assegnazioni_lettura on public.lead_assegnazioni for select to authenticated
  using (public.vedo_produttivita(user_id));

-- 4) Sceglie la persona per un lead e lo registra.
-- email_invio = dove mandare l'avviso: la mail @fondocasa.it della persona, altrimenti la casella dello store.
drop function if exists public.assegna_lead(text, text, text, text);
create function public.assegna_lead(p_canale text, p_fonte text default null,
                                    p_email text default null, p_telefono text default null)
returns table (user_id uuid, nome text, email text, email_invio text, team text, rating numeric, quota numeric, gia_assegnato boolean)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  c public.lead_canali;
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  dal date := (inizio_mese - interval '1 month')::date;
  al date := inizio_mese - 1;
  ident text := lower(coalesce(nullif(trim(p_email), ''), regexp_replace(coalesce(p_telefono, ''), '[^\d+]', '', 'g')));
  chiave text := case when ident <> '' then encode(digest(p_canale || ':' || ident, 'sha256'), 'hex') end;
  scelto uuid; r numeric; q numeric;
begin
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;

  perform pg_advisory_xact_lock(hashtext('assegna_lead:' || p_canale));

  -- Stesso lead nello stesso canale negli ultimi 30 giorni: stessa persona, senza contarlo di nuovo.
  if chiave is not null then
    select a.user_id, a.rating, a.quota into scelto, r, q from public.lead_assegnazioni a
    join public.profiles p on p.id = a.user_id and p.attivo
    where a.canale = p_canale and a.chiave_lead = chiave and a.creato_il > now() - interval '30 days'
    order by a.id desc limit 1;
    if scelto is not null then
      return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, true from public.profiles p where p.id = scelto;
      return;
    end if;
  end if;

  if c.modo = 'fisso' then
    scelto := c.fisso_user;
    if scelto is null then raise exception 'Canale % senza destinatario', p_canale; end if;
  else
    with partecipanti as (
      select p.id, greatest(coalesce(ra.rating, 0), c.rating_minimo) as peso, ra.rating
      from public.profiles p
      left join public.rating_agenti_calcolo(dal, al) ra on ra.user_id = p.id
      where p.attivo and p.livello = any (c.livelli)
    ),
    fatti as (
      select a.user_id as uid, count(*) as n from public.lead_assegnazioni a
      where a.canale = p_canale and a.creato_il >= inizio_mese group by 1
    ),
    tot as (select coalesce(sum(n), 0) as n from fatti),
    calcolo as (
      select pa.id, pa.rating, pa.peso / sum(pa.peso) over () as quota, coalesce(f.n, 0) as ricevuti
      from partecipanti pa left join fatti f on f.uid = pa.id
    )
    select k.id, k.rating, round(k.quota, 4) into scelto, r, q
    from calcolo k, tot
    order by (k.quota * (tot.n + 1) - k.ricevuti) desc, k.ricevuti, k.quota desc, random()
    limit 1;
    if scelto is null then raise exception 'Nessun partecipante attivo per il canale %', p_canale; end if;
  end if;

  -- Le prove (fonte con «prova») si calcolano ma non si registrano: non spostano le quote.
  if coalesce(p_fonte, '') not ilike '%prova%' then
    insert into public.lead_assegnazioni (canale, fonte, user_id, rating, quota, chiave_lead)
    values (p_canale, left(p_fonte, 60), scelto, r, q, chiave);
  end if;

  return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, false from public.profiles p where p.id = scelto;
end $$;
revoke execute on function public.assegna_lead(text, text, text, text) from public, anon, authenticated;
grant execute on function public.assegna_lead(text, text, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- 9/12/2026 – Partecipanti automatici (migrazione assegna_lead_partecipanti_automatici)
-- A ogni lead la funzione rilegge l'Area Agenti:
--   * entra chi ha profilo attivo, account non cancellato né bloccato e mail @fondocasa.it
--     (lo store manager anche senza: la sua mail va allo store);
--   * un agente appena registrato senza livello conta come «new»;
--   * chi viene disattivato o bloccato esce subito, anche dai doppioni dei 30 giorni;
--   * se il destinatario fisso (mutui) non è più attivo, la funzione dà errore e
--     Make manda il lead allo store come «DA ASSEGNARE».
-- Il corpo completo è quello applicato in Supabase; qui la funzione di controllo:
create or replace function public.lead_partecipante_valido(p public.profiles)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select p.attivo
     and (p.email ilike '%@fondocasa.it' or p.livello = 'store_manager')
     and exists (select 1 from auth.users u where u.id = p.id and u.deleted_at is null
                 and (u.banned_until is null or u.banned_until < now()));
$$;
revoke all on function public.lead_partecipante_valido(public.profiles) from public, anon, authenticated;
