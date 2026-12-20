-- Regole lead acquirenti (Nicola, 20/12/2026). Applicato in Supabase il 20/12/2026 con l'ok di Nicola.
-- Vedi anche area-agenti-lead-riassegnazione.sql (i canali "alternato" non si riassegnano) e la funzione lead-riassegnazione (solleciti).
-- 1) Cerca casa generici: rotazione 1 a 1 tra le buyer, senza rating.
-- 2) Lead dai siti immobile (SH-NN): buyer del team che ha raccolto l'incarico
--    (Team Nigido -> Federica Margarido, Team Esposito -> Angela Spavone).
-- 3) Email senza "@" (es. "—") = email vuota: il doppione si riconosce dal telefono.

-- A. Codice del sito immobile
alter table public.immobili add column if not exists codice_sito text;
create unique index if not exists immobili_codice_sito_key on public.immobili (upper(codice_sito)) where codice_sito is not null;
update public.immobili set codice_sito = 'SH-4'  where id = 3;   -- de Matha, Poggioreale
update public.immobili set codice_sito = 'SH-5'  where id = 5;   -- Mazzini, Frattamaggiore
update public.immobili set codice_sito = 'SH-7'  where id = 6;   -- Diaz, Portici
update public.immobili set codice_sito = 'SH-6'  where id = 7;   -- Salieri, Pianura
update public.immobili set codice_sito = 'SH-12' where id = 10;  -- Capodimonte
update public.immobili set codice_sito = 'SH-15' where id = 13;  -- Discesa Sanità

-- Siti senza scheda in Area Agenti: solo il team (risposte di Nicola, 20/12/2026)
create table if not exists public.lead_siti_team (
  codice_sito text primary key,
  team text not null,
  nota text,
  aggiornato_il timestamptz not null default now()
);
alter table public.lead_siti_team enable row level security;
insert into public.lead_siti_team (codice_sito, team, nota) values
  ('SH-2',  'Team Esposito', 'Via Baffi, Napoli'),
  ('SH-3',  'Team Nigido',   'Via Redi, Giugliano'),
  ('SH-11', 'Team Nigido',   'Parco Desirè, Curti'),
  ('SH-13', 'Team Nigido',   'Garage, Soccavo')
on conflict (codice_sito) do update set team = excluded.team, nota = excluded.nota, aggiornato_il = now();

-- B. Modalità "alternato" per il canale buyer
alter table public.lead_canali drop constraint lead_canali_modo_check;
alter table public.lead_canali add constraint lead_canali_modo_check check (modo = any (array['rating','fisso','alternato']));
update public.lead_canali set modo = 'alternato',
  note = 'Cerca casa: generici a rotazione 1 a 1 tra le buyer; siti immobile (SH-NN) alla buyer del team dell''incarico (Nicola, 20/12/2026)'
where canale = 'buyer';

-- C. Scelta del partecipante: in "alternato" tutti pesano uguale e contano solo i lead generici
create or replace function public.lead_scegli(p_canale text, p_escludi uuid[] default '{}'::uuid[])
 returns table(user_id uuid, rating numeric, quota numeric)
 language plpgsql stable security definer
 set search_path to 'public', 'extensions'
as $function$
declare
  c public.lead_canali;
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  dal date := (inizio_mese - interval '1 month')::date;
  al date := inizio_mese - 1;
  alt boolean;
begin
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;
  alt := c.modo = 'alternato';
  return query
  with partecipanti as (
    select p.id,
           case when alt then 1::numeric else greatest(coalesce(ra.rating, 0), c.rating_minimo) end as peso,
           ra.rating
    from public.profiles p
    left join public.rating_agenti_calcolo(dal, al) ra on ra.user_id = p.id
    where public.lead_partecipante_valido(p)
      and not (p.id = any (coalesce(p_escludi, '{}')))
      and (p.livello = any (c.livelli)
           or (p.livello is null and p.ruolo = 'agente' and 'new' = any (c.livelli)))
  ),
  fatti as (
    select a.user_id as uid, count(*) as n from public.lead_assegnazioni a
    join partecipanti pa on pa.id = a.user_id
    where a.canale = p_canale and a.creato_il >= case when alt then '-infinity'::timestamptz else inizio_mese end
      and (not alt or coalesce(a.fonte, '') !~* 'SH-[0-9]+')
    group by 1
  ),
  tot as (select coalesce(sum(n), 0) as n from fatti),
  calcolo as (
    select pa.id, pa.rating, pa.peso / sum(pa.peso) over () as quota, coalesce(f.n, 0) as ricevuti
    from partecipanti pa left join fatti f on f.uid = pa.id
  )
  select k.id, k.rating, round(k.quota, 4)
  from calcolo k, tot
  order by (k.quota * (tot.n + 1) - k.ricevuti) desc, k.ricevuti, k.quota desc, random()
  limit 1;
end $function$;

-- D. Assegnazione
create or replace function public.assegna_lead(p_canale text, p_fonte text default null::text, p_email text default null::text, p_telefono text default null::text, p_dettagli jsonb default null::jsonb)
 returns table(user_id uuid, nome text, email text, email_invio text, team text, rating numeric, quota numeric, gia_assegnato boolean, lead_id bigint)
 language plpgsql security definer
 set search_path to 'public', 'extensions'
as $function$
declare
  c public.lead_canali;
  v_email text := case when trim(coalesce(p_email, '')) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then lower(trim(p_email)) end;
  ident text := coalesce(v_email, regexp_replace(coalesce(p_telefono, ''), '[^\d+]', '', 'g'));
  chiave text := case when ident <> '' then encode(digest(p_canale || ':' || ident, 'sha256'), 'hex') end;
  d jsonb := coalesce(p_dettagli, '{}'::jsonb);
  v_nome text := coalesce(nullif(trim(d->>'nome_solo'), ''), nullif(trim(d->>'nome'), ''));
  v_cognome text := nullif(trim(coalesce(d->>'cognome', '')), '');
  v_zona text := coalesce(nullif(trim(d->>'zona'), ''), nullif(trim(d->>'quartiere'), ''), nullif(trim(d->>'zone'), ''),
                          nullif(trim(d->>'indirizzo_immobile'), ''), nullif(trim(d->>'indirizzo'), ''));
  v_msg text := coalesce(nullif(trim(d->>'messaggio'), ''), nullif(trim(d->>'note'), ''));
  v_sito text := case when p_canale = 'buyer' then upper(substring(d::text from '(?i)(SH-[0-9]+)')) end;
  v_team text;
  v_fonte text := p_fonte;
  scelto uuid; r numeric; q numeric; v_lead bigint;
begin
  if v_cognome is not null and (v_nome is null or position(lower(v_cognome) in lower(v_nome)) = 0) then
    v_nome := trim(coalesce(v_nome, '') || ' ' || v_cognome);
  end if;
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;
  perform pg_advisory_xact_lock(hashtext('assegna_lead:' || p_canale));
  if chiave is not null then
    select a.id, a.user_id, a.rating, a.quota into v_lead, scelto, r, q from public.lead_assegnazioni a
    join public.profiles p on p.id = a.user_id and public.lead_partecipante_valido(p)
    where a.canale = p_canale and a.chiave_lead = chiave and a.creato_il > now() - interval '30 days'
    order by a.id desc limit 1;
    if scelto is not null then
      if coalesce(p_fonte, '') not ilike '%prova%' then
        insert into public.lead_eventi (lead_id, autore, stato, nota)
        values (v_lead, null, null, 'Il cliente ha scritto di nuovo dal modulo' || coalesce(' «' || left(p_fonte, 60) || '»', '')
                || coalesce(': ' || left(v_msg, 500), ''));
      end if;
      return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, true, v_lead from public.profiles p where p.id = scelto;
      return;
    end if;
  end if;
  -- Lead da un sito immobile: buyer del team che ha l'incarico
  if v_sito is not null then
    v_fonte := left(coalesce(nullif(p_fonte, ''), 'immobile') || ' · ' || v_sito, 60);
    select i.team, b.id into v_team, scelto from public.immobili i
      left join public.profiles b on b.id = i.buyer_id and b.livello = 'buyer' and public.lead_partecipante_valido(b)
      where upper(i.codice_sito) = v_sito limit 1;
    if v_team is null then
      select s.team into v_team from public.lead_siti_team s where upper(s.codice_sito) = v_sito;
    end if;
    if v_team is not null and scelto is null then
      select p.id into scelto from public.profiles p
      where p.livello = 'buyer' and p.team = v_team and public.lead_partecipante_valido(p)
      order by p.id limit 1;
    end if;
  end if;
  if scelto is null then
    if c.modo = 'fisso' then
      select p.id into scelto from public.profiles p where p.id = c.fisso_user and public.lead_partecipante_valido(p);
      if scelto is null then raise exception 'Canale %: destinatario fisso assente o non più attivo', p_canale; end if;
    else
      select s.user_id, s.rating, s.quota into scelto, r, q from public.lead_scegli(p_canale) s;
      if scelto is null then raise exception 'Nessun partecipante attivo per il canale %', p_canale; end if;
    end if;
  end if;
  if coalesce(p_fonte, '') not ilike '%prova%' then
    insert into public.lead_assegnazioni (canale, fonte, user_id, rating, quota, chiave_lead,
                                          cliente_nome, cliente_telefono, cliente_email, cliente_zona, messaggio, dettagli)
    values (p_canale, left(v_fonte, 60), scelto, r, q, chiave,
            left(v_nome, 120), left(nullif(trim(p_telefono), ''), 40), left(v_email, 160),
            left(v_zona, 200), left(v_msg, 4000), p_dettagli)
    returning id into v_lead;
  end if;
  return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, false, v_lead from public.profiles p where p.id = scelto;
end $function$;

-- E. Sollecito alla buyer al posto della riassegnazione (Nicola, 20/12/2026).
-- Primo sollecito dopo p_ore senza stato, poi uno ogni 24 ore finché lo stato resta "nuovo".
create or replace function public.sollecita_lead_buyer(p_ore int default 12, p_solo_elenco boolean default false)
 returns table(lead_id bigint, canale text, fonte text, creato_il timestamptz, cliente_nome text, cliente_telefono text,
               cliente_email text, cliente_zona text, messaggio text, a_nome text, a_email text, a_team text, solleciti int)
 language plpgsql security definer
 set search_path to 'public', 'extensions'
as $function$
declare l record; n int;
begin
  for l in
    select a.*, p.nome as p_nome, p.email as p_email, p.team as p_team
    from public.lead_assegnazioni a
    join public.lead_canali c on c.canale = a.canale and c.modo = 'alternato'
    join public.profiles p on p.id = a.user_id
    where a.stato = 'nuovo'
      and a.assegnato_il < now() - make_interval(hours => p_ore)
      and not exists (select 1 from public.lead_eventi e where e.lead_id = a.id and e.nota like 'Sollecito%'
                        and e.creato_il > now() - interval '24 hours')
    order by a.id
    for update of a skip locked
  loop
    select count(*) into n from public.lead_eventi e where e.lead_id = l.id and e.nota like 'Sollecito%';
    if not p_solo_elenco then
      insert into public.lead_eventi (lead_id, autore, stato, nota)
      values (l.id, null, null, 'Sollecito n. ' || (n + 1) || ' a ' || l.p_nome || ': nessuno stato dopo ' || p_ore || ' ore');
    end if;
    lead_id := l.id; canale := l.canale; fonte := l.fonte; creato_il := l.creato_il; cliente_nome := l.cliente_nome;
    cliente_telefono := l.cliente_telefono; cliente_email := l.cliente_email; cliente_zona := l.cliente_zona;
    messaggio := l.messaggio; a_nome := l.p_nome; a_email := l.p_email; a_team := l.p_team; solleciti := n + 1;
    return next;
  end loop;
end $function$;
revoke all on function public.sollecita_lead_buyer(int, boolean) from public, anon, authenticated;
