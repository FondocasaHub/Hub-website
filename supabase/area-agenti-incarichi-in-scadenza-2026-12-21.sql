-- Area Agenti – Incarichi in scadenza e tempi di riassegnazione per canale (21/12/2026, decisi da Nicola).
-- GIÀ APPLICATO al database di produzione il 21/12/2026 (migrazioni Supabase incarichi_in_scadenza_2026_12_21 e seguenti):
-- questo file serve a tenere nel codice lo stato attuale. Rieseguirlo è sicuro (create or replace / if not exists).
--
-- Incarichi in scadenza: ogni lunedì il Mac legge dai siti pubblici di Immobiliare.it e Idealista gli annunci delle altre agenzie
-- e li manda alla Edge Function incarichi-scadenza, che chiama scadenze_registra. Gli immobili online da almeno 5 mesi vanno al
-- canale "scadenze", a scalare per posizione nel rating (3 quote al primo, 1 all'ultimo, tutti ricevono). Ribassi, nuove agenzie
-- e annunci spariti diventano note dello stesso lead.
-- Riassegnazione (lead_canali.ore_riassegnazione): campagne 12 ore, privati 24 ore, incarichi in scadenza 30 giorni.

-- Incarichi in scadenza (21/12/2026, deciso da Nicola).
-- Annunci delle altre agenzie su Immobiliare.it e Idealista, letti dai siti pubblici ogni settimana.
-- Quando un immobile è online da almeno 5 mesi lo si assegna per rating a un consulente del canale "scadenze".
-- L'immobile resta allo stesso consulente; passa al collega successivo solo se dopo 30 giorni non ha ancora uno stato.
-- A ogni giro il consulente riceve gli aggiornamenti del suo immobile (ribasso, nuova agenzia, annuncio sparito).

-- 1. Canale
insert into public.lead_canali (canale, modo, livelli, rating_minimo, note, aggiornato_il)
values ('scadenze', 'rating', array['new','junior','senior','team_manager','store_manager'], 10,
        'Incarichi in scadenza delle altre agenzie (Immobiliare.it e Idealista, siti pubblici): assegnati al 5° mese online, '
        || 'a scalare per posizione nel rating (il primo 3 quote, l''ultimo 1, tutti ricevono). Restano allo stesso consulente; passano al collega '
        || 'successivo solo se dopo 30 giorni non hanno ancora uno stato (Nicola, 21/12/2026)', now())
on conflict (canale) do nothing;

-- 2. Fotografie degli annunci
create table if not exists public.annunci_portali (
  portale text not null,
  id_annuncio text not null,
  chiave_immobile text not null,
  agenzia text,
  zona text,
  via text,
  mq integer,
  locali text,
  piano text,
  prezzo numeric,
  prezzo_primo numeric,
  prezzo_precedente numeric,
  titolo text,
  link text,
  data_stimata date,
  primo_avvistamento timestamptz not null default now(),
  ultimo_avvistamento timestamptz not null default now(),
  online boolean not null default true,
  sparito_il timestamptz,
  primary key (portale, id_annuncio)
);
create index if not exists annunci_portali_chiave on public.annunci_portali (chiave_immobile);
alter table public.annunci_portali enable row level security;
drop policy if exists annunci_portali_lettura_admin on public.annunci_portali;
create policy annunci_portali_lettura_admin on public.annunci_portali for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.ruolo in ('admin', 'manager')));
create index if not exists lead_assegnazioni_scadenze on public.lead_assegnazioni (chiave_lead) where canale = 'scadenze';


-- 2b. Tempi di riassegnazione per canale (Nicola, 21/12/2026: campagne 12 ore, privati 24, incarichi in scadenza 30 giorni)
alter table public.lead_canali add column if not exists ore_riassegnazione integer;
comment on column public.lead_canali.ore_riassegnazione is 'Ore senza stato dopo le quali il lead passa a un collega; vuoto = quelle passate dalla funzione (12).';
update public.lead_canali set ore_riassegnazione = 24 where canale = 'privati';
update public.lead_canali set ore_riassegnazione = 720 where canale = 'scadenze';

-- 3. Funzioni, copiate dal database il 21/12/2026 (pg_get_functiondef)

CREATE OR REPLACE FUNCTION public.lead_da_lavorare()
 RETURNS TABLE(id bigint, creato_il timestamp with time zone, canale text, fonte text, user_id uuid, agente_nome text, agente_team text, cliente_nome text, cliente_telefono text, cliente_email text, cliente_zona text, messaggio text, dettagli jsonb, stato text, follow_up_il date, ko_motivo text, stato_aggiornato_il timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  (select a.id, a.creato_il, a.canale, a.fonte, a.user_id, p.nome, p.team,
         a.cliente_nome, a.cliente_telefono, a.cliente_email, a.cliente_zona, a.messaggio, a.dettagli,
         a.stato, a.follow_up_il, a.ko_motivo, a.stato_aggiornato_il
  from public.lead_assegnazioni a join public.profiles p on p.id = a.user_id
  where public.vedo_produttivita(a.user_id) and a.canale <> 'scadenze'
  order by a.creato_il desc
  limit 1000)
  union all
  (select a.id, a.creato_il, a.canale, a.fonte, a.user_id, p.nome, p.team,
         a.cliente_nome, a.cliente_telefono, a.cliente_email, a.cliente_zona, a.messaggio, a.dettagli,
         a.stato, a.follow_up_il, a.ko_motivo, a.stato_aggiornato_il
  from public.lead_assegnazioni a join public.profiles p on p.id = a.user_id
  where public.vedo_produttivita(a.user_id) and a.canale = 'scadenze'
  order by a.creato_il desc
  limit 4000)
  order by creato_il desc;
$function$
;

CREATE OR REPLACE FUNCTION public.lead_riepilogo_settimana(p_dal date, p_al date)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with sett as (
    select a.* from public.lead_assegnazioni a
    where (a.creato_il at time zone 'Europe/Rome')::date between p_dal and p_al
      and a.canale <> 'scadenze'  -- 21/12/2026: gli incarichi in scadenza hanno il loro riepilogo
  ),
  persone as (
    select user_id from sett
    union select unnest(assegnatari_precedenti) from sett
    union select user_id from public.lead_assegnazioni
          where canale <> 'scadenze' and stato not in ('incarico','ko') and (stato = 'nuovo' or (stato = 'follow_up' and follow_up_il < current_date))
  ),
  righe as (
    select p.id, p.nome, coalesce(p.team, 'Store') team,
      count(s.id) filter (where s.user_id = p.id)                                     ricevuti,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'listing')            listing,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'buyer')              buyer,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'mutuo')              mutuo,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'nuovo')               nuovo,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'chiamato')            chiamato,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'appuntamento')        appuntamento,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'valutazione')         valutazione,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'incarico')            incarico,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'follow_up')           follow_up,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'ko')                  ko,
      count(s.id) filter (where s.user_id = p.id and s.riassegnazioni > 0)            ricevutiDaRiassegnazione,
      count(s.id) filter (where p.id = any(s.assegnatari_precedenti))                 persiPerRiassegnazione
    from public.profiles p
    join persone pe on pe.user_id = p.id
    left join sett s on s.user_id = p.id or p.id = any(s.assegnatari_precedenti)
    group by p.id, p.nome, p.team
  ),
  aperti as (
    select a.user_id,
      count(*) filter (where a.stato = 'nuovo')                                     da_lavorare,
      count(*) filter (where a.stato = 'follow_up' and a.follow_up_il < current_date) fu_scaduti
    from public.lead_assegnazioni a where a.canale <> 'scadenze' and a.stato not in ('incarico','ko') group by 1
  ),
  agenti as (
    select r.*, coalesce(ap.da_lavorare, 0) da_lavorare, coalesce(ap.fu_scaduti, 0) fu_scaduti
    from righe r left join aperti ap on ap.user_id = r.id
  )
  select jsonb_build_object(
    'dal', p_dal, 'al', p_al,
    'aggiornato', to_char(now() at time zone 'Europe/Rome', 'DD/MM/YYYY HH24:MI'),
    'totale', jsonb_build_object(
      'ricevuti', (select count(*) from sett),
      'listing', (select count(*) from sett where canale = 'listing'),
      'buyer', (select count(*) from sett where canale = 'buyer'),
      'mutuo', (select count(*) from sett where canale = 'mutuo'),
      'nuovo', (select count(*) from sett where stato = 'nuovo'),
      'lavorati', (select count(*) from sett where stato <> 'nuovo'),
      'appuntamento', (select count(*) from sett where stato in ('appuntamento','valutazione','incarico')),
      'incarico', (select count(*) from sett where stato = 'incarico'),
      'ko', (select count(*) from sett where stato = 'ko'),
      'riassegnati', (select count(*) from sett where riassegnazioni > 0),
      'daLavorare', (select coalesce(sum(da_lavorare), 0) from aperti),
      'followUpScaduti', (select coalesce(sum(fu_scaduti), 0) from aperti)),
    'agenti', coalesce((select jsonb_agg(jsonb_build_object(
        'userId', id, 'nome', nome, 'team', team,
        'ricevuti', ricevuti, 'listing', listing, 'buyer', buyer, 'mutuo', mutuo,
        'nuovo', nuovo, 'chiamato', chiamato, 'appuntamento', appuntamento, 'valutazione', valutazione,
        'incarico', incarico, 'followUp', follow_up, 'ko', ko,
        'ricevutiDaRiassegnazione', ricevutiDaRiassegnazione, 'persiPerRiassegnazione', persiPerRiassegnazione,
        'daLavorare', da_lavorare, 'followUpScaduti', fu_scaduti)
      order by team, ricevuti desc, nome) from agenti), '[]'::jsonb)
  );
$function$
;

CREATE OR REPLACE FUNCTION public.lead_scegli(p_canale text, p_escludi uuid[] DEFAULT '{}'::uuid[])
 RETURNS TABLE(user_id uuid, rating numeric, quota numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  c public.lead_canali;
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  dal date := (inizio_mese - interval '1 month')::date;
  al date := inizio_mese - 1;
  alt boolean;
  pos boolean := p_canale = 'scadenze';
begin
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;
  alt := c.modo = 'alternato';
  return query
  with base as (
    select p.id, ra.rating
    from public.profiles p
    left join public.rating_agenti_calcolo(dal, al) ra on ra.user_id = p.id
    where public.lead_partecipante_valido(p)
      and not (p.id = any (coalesce(p_escludi, '{}')))
      and (p.livello = any (c.livelli)
           or (p.livello is null and p.ruolo = 'agente' and 'new' = any (c.livelli)))
  ),
  partecipanti as (
    select b.id, b.rating,
           case when alt then 1::numeric
                when pos then (3 - 2 * percent_rank() over (order by coalesce(b.rating, 0) desc))::numeric
                else greatest(coalesce(b.rating, 0), c.rating_minimo) end as peso
    from base b
  ),
  fatti as (
    select a.user_id as uid, count(*) as n from public.lead_assegnazioni a
    join partecipanti pa on pa.id = a.user_id
    where a.canale = p_canale and a.creato_il >= case when alt then '-infinity'::timestamptz else inizio_mese::timestamptz end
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
end $function$
;

drop function if exists public.riassegna_lead_scaduti(integer, boolean);
CREATE OR REPLACE FUNCTION public.riassegna_lead_scaduti(p_ore integer DEFAULT 12, p_solo_elenco boolean DEFAULT false)
 RETURNS TABLE(lead_id bigint, canale text, fonte text, creato_il timestamp with time zone, cliente_nome text, cliente_telefono text, cliente_email text, cliente_zona text, messaggio text, da_nome text, da_email text, da_team text, a_nome text, a_email text, a_team text, ore integer, dettagli jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
 SET statement_timeout TO '140s'
AS $function$
declare
  l record;
  esclusi uuid[];
  n_id uuid; n_rating numeric; n_quota numeric;
  vecchio public.profiles; nuovo public.profiles;
begin
  for l in
    select a.*, coalesce(c.ore_riassegnazione, p_ore) as ore_canale from public.lead_assegnazioni a
    join public.lead_canali c on c.canale = a.canale
    where a.stato = 'nuovo' and c.modo not in ('fisso', 'alternato')
      and a.assegnato_il < now() - make_interval(hours => coalesce(c.ore_riassegnazione, p_ore))
    order by a.id
    for update of a skip locked
  loop
    perform pg_advisory_xact_lock(hashtext('assegna_lead:' || l.canale));
    esclusi := array_append(l.assegnatari_precedenti, l.user_id);
    n_id := null;
    select s.user_id, s.rating, s.quota into n_id, n_rating, n_quota from public.lead_scegli(l.canale, esclusi) s;
    continue when n_id is null;
    select * into vecchio from public.profiles p where p.id = l.user_id;
    select * into nuovo from public.profiles p where p.id = n_id;
    if not p_solo_elenco then
      update public.lead_assegnazioni a
      set user_id = n_id, rating = n_rating, quota = n_quota, assegnato_il = now(),
          riassegnazioni = a.riassegnazioni + 1, assegnatari_precedenti = esclusi
      where a.id = l.id;
      insert into public.lead_eventi (lead_id, autore, stato, nota)
      values (l.id, null, null, format('Riassegnato in automatico: nessuno stato segnato entro %s ore da %s. Ora è di %s.',
                                       l.ore_canale, coalesce(vecchio.nome, vecchio.email, 'chi lo aveva'), coalesce(nuovo.nome, nuovo.email)));
    end if;
    lead_id := l.id; canale := l.canale; fonte := l.fonte; creato_il := l.creato_il;
    cliente_nome := l.cliente_nome; cliente_telefono := l.cliente_telefono; cliente_email := l.cliente_email;
    cliente_zona := l.cliente_zona; messaggio := l.messaggio;
    da_nome := coalesce(vecchio.nome, vecchio.email); da_email := lower(vecchio.email); da_team := vecchio.team;
    a_nome := coalesce(nuovo.nome, nuovo.email); a_email := lower(nuovo.email); a_team := nuovo.team;
    ore := l.ore_canale; dettagli := l.dettagli;
    return next;
  end loop;
end $function$
;
revoke all on function public.riassegna_lead_scaduti(integer, boolean) from public, anon, authenticated;
grant execute on function public.riassegna_lead_scaduti(integer, boolean) to service_role;

CREATE OR REPLACE FUNCTION public.scadenze_registra(p_portale text, p_annunci jsonb, p_soglia_mesi numeric DEFAULT 5, p_prova boolean DEFAULT false)
 RETURNS TABLE(lead_id bigint, user_id uuid, tipo text, chiave text, nota text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
 SET statement_timeout TO '120s'
AS $function$
declare
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  c public.lead_canali;
  r record;
  scelto uuid; v_rating numeric; v_quota numeric; v_lead bigint;
  tot integer;
  soglia date := (current_date - make_interval(days => round(p_soglia_mesi * 30.44)::int))::date;
begin
  select * into c from public.lead_canali where canale = 'scadenze';
  if not found then raise exception 'Canale scadenze assente'; end if;
  perform pg_advisory_xact_lock(hashtext('assegna_lead:scadenze'));

  create temp table inc on commit drop as
  select x.id::text id, x.chiave, x.agenzia, x.zona, x.via, x.mq, x.locali, x.piano, x.prezzo, x.titolo, x.link, x.data_stimata
  from jsonb_to_recordset(p_annunci) as x(id text, chiave text, agenzia text, zona text, via text, mq integer, locali text,
       piano text, prezzo numeric, titolo text, link text, data_stimata date)
  where x.id is not null and x.chiave is not null;
  if (select count(*) from inc) < 50 then raise exception 'Fotografia troppo piccola (% annunci): probabile errore di lettura, nessuna modifica', (select count(*) from inc); end if;

  if (select count(*) from inc) < 0.7 * (select count(*) from public.annunci_portali a where a.portale = p_portale and a.online) then
    raise exception 'Fotografia incompleta: % annunci contro % online la volta scorsa. Nessuna modifica.',
      (select count(*) from inc), (select count(*) from public.annunci_portali a where a.portale = p_portale and a.online);
  end if;

  create temp table cambi on commit drop as
  select i.chiave, i.id, i.agenzia, a.prezzo vecchio, i.prezzo nuovo
  from inc i join public.annunci_portali a on a.portale = p_portale and a.id_annuncio = i.id
  where i.prezzo is not null and a.prezzo is not null and i.prezzo < a.prezzo;

  create temp table spariti on commit drop as
  select a.chiave_immobile chiave, a.id_annuncio id, a.agenzia from public.annunci_portali a
  where a.portale = p_portale and a.online and not exists (select 1 from inc i where i.id = a.id_annuncio);

  create temp table nuovi_annunci on commit drop as
  select i.* from inc i where not exists (select 1 from public.annunci_portali a where a.portale = p_portale and a.id_annuncio = i.id);

  create temp table stato on commit drop as
  with tutte as (
    select a.chiave_immobile chiave, a.agenzia, a.zona, a.via, a.mq, a.prezzo, a.titolo, a.link, a.portale,
           least(coalesce(a.data_stimata, a.primo_avvistamento::date), a.primo_avvistamento::date) inizio,
           (a.online and not (a.portale = p_portale and not exists (select 1 from inc i where i.id = a.id_annuncio))) online
    from public.annunci_portali a
    where not (a.portale = p_portale and exists (select 1 from inc i where i.id = a.id_annuncio))
    union all
    select i.chiave, i.agenzia, i.zona, i.via, i.mq, i.prezzo, i.titolo, i.link, p_portale,
           least(coalesce(i.data_stimata, coalesce(a.primo_avvistamento, now())::date), coalesce(a.primo_avvistamento, now())::date), true
    from inc i left join public.annunci_portali a on a.portale = p_portale and a.id_annuncio = i.id
  )
  select t.chiave, min(t.inizio) inizio, bool_or(t.online) online,
         (array_agg(t.agenzia order by t.online desc, t.prezzo))[1] agenzia,
         (array_agg(t.zona order by t.online desc))[1] zona,
         (array_agg(t.via order by t.online desc))[1] via,
         (array_agg(t.mq order by t.online desc))[1] mq,
         (array_agg(t.prezzo order by t.online desc, t.prezzo))[1] prezzo,
         (array_agg(t.titolo order by t.online desc))[1] titolo,
         (array_agg(t.link order by t.online desc, (t.portale = p_portale) desc))[1] link,
         (array_agg(t.portale order by t.online desc, (t.portale = p_portale) desc))[1] portale
  from tutte t
  where coalesce(t.agenzia, '') !~* 'fondocasa|fc punto|punto hub|\mast[ae]\M|aste ?&|asta giudiziar'
    and coalesce(t.titolo, '') !~* '\masta\M|giudiziari'  -- 21/12/2026: gli immobili all'asta non sono incarichi da acquisire
  group by t.chiave;

  if not p_prova then
    insert into public.annunci_portali as a (portale, id_annuncio, chiave_immobile, agenzia, zona, via, mq, locali, piano, prezzo, prezzo_primo, titolo, link, data_stimata)
    select p_portale, i.id, i.chiave, i.agenzia, i.zona, i.via, i.mq, i.locali, i.piano, i.prezzo, i.prezzo, i.titolo, i.link, i.data_stimata from inc i
    on conflict (portale, id_annuncio) do update set
      chiave_immobile = excluded.chiave_immobile, agenzia = excluded.agenzia, zona = excluded.zona, via = excluded.via, mq = excluded.mq,
      locali = excluded.locali, piano = excluded.piano, titolo = excluded.titolo, link = excluded.link,
      prezzo_precedente = case when excluded.prezzo is distinct from a.prezzo then a.prezzo else a.prezzo_precedente end,
      prezzo = excluded.prezzo, ultimo_avvistamento = now(), online = true, sparito_il = null,
      data_stimata = coalesce(a.data_stimata, excluded.data_stimata);
    update public.annunci_portali a set online = false, sparito_il = now()
    from spariti s where a.portale = p_portale and a.id_annuncio = s.id;
  end if;

  create temp table part on commit drop as
  with partecipanti as (
    select p.id, ra.rating, greatest(coalesce(ra.rating, 0), c.rating_minimo) peso
    from public.profiles p
    left join public.rating_agenti_calcolo((inizio_mese - interval '1 month')::date, inizio_mese - 1) ra on ra.user_id = p.id
    where public.lead_partecipante_valido(p)
      and (p.livello = any (c.livelli) or (p.livello is null and p.ruolo = 'agente' and 'new' = any (c.livelli)))
  ),
  graduati as (
    select pa.*, (3 - 2 * percent_rank() over (order by coalesce(pa.rating, 0) desc))::numeric peso_posizione from partecipanti pa
  )
  select pa.id, pa.rating, pa.peso_posizione / sum(pa.peso_posizione) over () quota,
         (select count(*) from public.lead_assegnazioni a where a.canale = 'scadenze' and a.user_id = pa.id and a.creato_il >= inizio_mese)::int ricevuti
  from graduati pa;
  select coalesce(sum(ricevuti), 0) into tot from part;

  for r in
    select a.id, a.user_id, s.chiave from public.lead_assegnazioni a join stato s on s.chiave = a.chiave_lead
    join public.profiles p on p.id = a.user_id
    where a.canale = 'scadenze' and not public.lead_partecipante_valido(p)
  loop
    select k.id, k.rating, round(k.quota, 4) into scelto, v_rating, v_quota from part k
    order by (k.quota * (tot + 1) - k.ricevuti) desc, k.ricevuti, k.quota desc, random() limit 1;
    continue when scelto is null;
    if not p_prova then
      update public.lead_assegnazioni set user_id = scelto, rating = v_rating, quota = v_quota, assegnato_il = now(),
        riassegnazioni = riassegnazioni + 1, assegnatari_precedenti = array_append(assegnatari_precedenti, r.user_id)
      where id = r.id;
      insert into public.lead_eventi (lead_id, autore, stato, nota)
      values (r.id, null, null, 'Il consulente precedente non è più attivo: l''immobile passa a un nuovo consulente, che lo segue da ora in poi.');
    end if;
    update part set ricevuti = ricevuti + 1 where id = scelto; tot := tot + 1;
    lead_id := r.id; user_id := scelto; tipo := 'riassegnato'; chiave := r.chiave; nota := 'Consulente precedente non più attivo';
    return next;
  end loop;

  for r in
    select a.id, a.user_id, x.chiave, x.nota from (
      select c2.chiave, format('Ribasso su %s: da %s € a %s € (%s)', p_portale, to_char(c2.vecchio, 'FM999G999G999'), to_char(c2.nuovo, 'FM999G999G999'), coalesce(c2.agenzia, 'agenzia')) nota from cambi c2
      union all
      select n.chiave, format('Nuovo annuncio su %s: ora lo pubblica %s a %s €', p_portale, coalesce(n.agenzia, 'un''agenzia'), to_char(n.prezzo, 'FM999G999G999')) from nuovi_annunci n
      union all
      select s.chiave, format('Annuncio non più online su %s (%s): verificare se è venduto, ritirato o passato a un''altra agenzia', p_portale, coalesce(s.agenzia, 'agenzia')) from spariti s
    ) x join public.lead_assegnazioni a on a.canale = 'scadenze' and a.chiave_lead = x.chiave
    where coalesce(x.chiave, '') <> ''
  loop
    if not p_prova then
      insert into public.lead_eventi (lead_id, autore, stato, nota) values (r.id, null, null, r.nota);
    end if;
    lead_id := r.id; user_id := r.user_id; tipo := 'aggiornamento'; chiave := r.chiave; nota := r.nota;
    return next;
  end loop;

  for r in
    select s.* from stato s
    where s.online and s.inizio <= soglia
      and not exists (select 1 from public.lead_assegnazioni a where a.canale = 'scadenze' and a.chiave_lead = s.chiave)
    order by s.inizio
  loop
    select k.id, k.rating, round(k.quota, 4) into scelto, v_rating, v_quota from part k
    order by (k.quota * (tot + 1) - k.ricevuti) desc, k.ricevuti, k.quota desc, random() limit 1;
    exit when scelto is null;
    v_lead := null;
    if not p_prova then
      insert into public.lead_assegnazioni (canale, fonte, user_id, rating, quota, chiave_lead, cliente_nome, cliente_zona, messaggio, dettagli)
      values ('scadenze', left('scadenze ' || r.portale, 60), scelto, v_rating, v_quota, r.chiave,
              left('Incarico in scadenza – ' || coalesce(r.agenzia, 'agenzia'), 120), left(r.zona, 200),
              left(format('%s. Prezzo %s €. Online almeno dal %s (circa %s mesi). Agenzia: %s. Annuncio: %s',
                          r.titolo, to_char(r.prezzo, 'FM999G999G999'), to_char(r.inizio, 'DD/MM/YYYY'),
                          floor((current_date - r.inizio) / 30.44), coalesce(r.agenzia, '?'), r.link), 4000),
              jsonb_build_object('chiave_immobile', r.chiave, 'portale', r.portale, 'link', r.link, 'agenzia', r.agenzia, 'via', r.via,
                                 'mq', r.mq, 'prezzo', r.prezzo, 'zona', r.zona, 'titolo', r.titolo, 'online_dal', r.inizio))
      returning id into v_lead;
    end if;
    update part set ricevuti = ricevuti + 1 where id = scelto; tot := tot + 1;
    lead_id := v_lead; user_id := scelto; tipo := 'nuovo'; chiave := r.chiave;
    nota := format('%s – %s € – online dal %s – %s', r.titolo, to_char(r.prezzo, 'FM999G999G999'), to_char(r.inizio, 'DD/MM/YYYY'), coalesce(r.agenzia, '?'));
    return next;
  end loop;
end $function$
;
revoke all on function public.scadenze_registra(text, jsonb, numeric, boolean) from public, anon, authenticated;
grant execute on function public.scadenze_registra(text, jsonb, numeric, boolean) to service_role;
