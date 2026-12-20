-- Riassegnazione automatica dei lead del sito non lavorati (deciso da Nicola il 09/12/2026: «riassegna dopo 12 ore»).
-- Un lead ancora "nuovo" (nessuno stato segnato in «I miei lead») 12 ore dopo l'assegnazione passa a un altro
-- partecipante dello stesso canale, scelto con la stessa regola del rating di assegna_lead, escludendo chi lo ha già avuto.
-- Se tutti i partecipanti lo hanno già avuto, resta all'ultimo. Il canale a destinatario fisso (mutuo) non si riassegna.
-- Il controllo gira ogni 15 minuti (cron "lead-riassegnazione-15m") tramite la Edge Function lead-riassegnazione,
-- che chiama riassegna_lead_scaduti() e manda le email di avviso.
-- Si esegue dopo area-agenti-lead-meritocratici.sql e area-agenti-lead-lavorazione.sql.

alter table public.lead_assegnazioni
  add column if not exists assegnato_il timestamptz,
  add column if not exists riassegnazioni integer not null default 0,
  add column if not exists assegnatari_precedenti uuid[] not null default '{}';
update public.lead_assegnazioni set assegnato_il = creato_il where assegnato_il is null;
alter table public.lead_assegnazioni alter column assegnato_il set default now();
alter table public.lead_assegnazioni alter column assegnato_il set not null;
create index if not exists lead_assegnazioni_da_lavorare on public.lead_assegnazioni (assegnato_il) where stato = 'nuovo';

-- Scelta del partecipante con il rating (stessa regola di prima, ora condivisa da assegna_lead e dalla riassegnazione).
create or replace function public.lead_scegli(p_canale text, p_escludi uuid[] default '{}')
returns table(user_id uuid, rating numeric, quota numeric)
language plpgsql stable security definer set search_path = public, extensions as $$
declare
  c public.lead_canali;
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  dal date := (inizio_mese - interval '1 month')::date;
  al date := inizio_mese - 1;
begin
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;
  return query
  with partecipanti as (
    select p.id, greatest(coalesce(ra.rating, 0), c.rating_minimo) as peso, ra.rating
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
    where a.canale = p_canale and a.creato_il >= inizio_mese group by 1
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
end $$;
revoke execute on function public.lead_scegli(text, uuid[]) from public, anon, authenticated;

-- assegna_lead: identica a prima, ma la scelta passa da lead_scegli.
create or replace function public.assegna_lead(p_canale text, p_fonte text default null, p_email text default null,
                                               p_telefono text default null, p_dettagli jsonb default null)
returns table(user_id uuid, nome text, email text, email_invio text, team text, rating numeric, quota numeric, gia_assegnato boolean, lead_id bigint)
language plpgsql security definer set search_path = public, extensions as $$
declare
  c public.lead_canali;
  ident text := lower(coalesce(nullif(trim(p_email), ''), regexp_replace(coalesce(p_telefono, ''), '[^\d+]', '', 'g')));
  chiave text := case when ident <> '' then encode(digest(p_canale || ':' || ident, 'sha256'), 'hex') end;
  d jsonb := coalesce(p_dettagli, '{}'::jsonb);
  v_nome text := coalesce(nullif(trim(d->>'nome_solo'), ''), nullif(trim(d->>'nome'), ''));
  v_cognome text := nullif(trim(coalesce(d->>'cognome', '')), '');
  v_zona text := coalesce(nullif(trim(d->>'zona'), ''), nullif(trim(d->>'quartiere'), ''), nullif(trim(d->>'zone'), ''),
                          nullif(trim(d->>'indirizzo_immobile'), ''), nullif(trim(d->>'indirizzo'), ''));
  v_msg text := coalesce(nullif(trim(d->>'messaggio'), ''), nullif(trim(d->>'note'), ''));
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

  if c.modo = 'fisso' then
    select p.id into scelto from public.profiles p where p.id = c.fisso_user and public.lead_partecipante_valido(p);
    if scelto is null then raise exception 'Canale %: destinatario fisso assente o non più attivo', p_canale; end if;
  else
    select s.user_id, s.rating, s.quota into scelto, r, q from public.lead_scegli(p_canale) s;
    if scelto is null then raise exception 'Nessun partecipante attivo per il canale %', p_canale; end if;
  end if;

  if coalesce(p_fonte, '') not ilike '%prova%' then
    insert into public.lead_assegnazioni (canale, fonte, user_id, rating, quota, chiave_lead,
                                          cliente_nome, cliente_telefono, cliente_email, cliente_zona, messaggio, dettagli)
    values (p_canale, left(p_fonte, 60), scelto, r, q, chiave,
            left(v_nome, 120), left(nullif(trim(p_telefono), ''), 40), left(lower(nullif(trim(p_email), '')), 160),
            left(v_zona, 200), left(v_msg, 4000), p_dettagli)
    returning id into v_lead;
  end if;

  return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, false, v_lead from public.profiles p where p.id = scelto;
end $$;
revoke execute on function public.assegna_lead(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.assegna_lead(text, text, text, text, jsonb) to service_role;

-- Riassegnazione. p_solo_elenco = true: dice cosa farebbe senza cambiare nulla (per le prove).
create or replace function public.riassegna_lead_scaduti(p_ore integer default 12, p_solo_elenco boolean default false)
returns table(lead_id bigint, canale text, fonte text, creato_il timestamptz, cliente_nome text, cliente_telefono text,
              cliente_email text, cliente_zona text, messaggio text,
              da_nome text, da_email text, da_team text, a_nome text, a_email text, a_team text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  l public.lead_assegnazioni;
  esclusi uuid[];
  n_id uuid; n_rating numeric; n_quota numeric;
  vecchio public.profiles; nuovo public.profiles;
begin
  for l in
    select a.* from public.lead_assegnazioni a
    join public.lead_canali c on c.canale = a.canale
    where a.stato = 'nuovo' and c.modo not in ('fisso', 'alternato')  -- 20/12/2026: i lead acquirenti non si riassegnano (sollecito)
      and a.assegnato_il < now() - make_interval(hours => p_ore)
    order by a.id
    for update of a skip locked
  loop
    perform pg_advisory_xact_lock(hashtext('assegna_lead:' || l.canale));
    esclusi := array_append(l.assegnatari_precedenti, l.user_id);
    n_id := null;
    select s.user_id, s.rating, s.quota into n_id, n_rating, n_quota from public.lead_scegli(l.canale, esclusi) s;
    continue when n_id is null;  -- l'hanno già avuto tutti: resta all'ultimo

    select * into vecchio from public.profiles where id = l.user_id;
    select * into nuovo from public.profiles where id = n_id;
    if not p_solo_elenco then
      update public.lead_assegnazioni
      set user_id = n_id, rating = n_rating, quota = n_quota, assegnato_il = now(),
          riassegnazioni = riassegnazioni + 1, assegnatari_precedenti = esclusi
      where id = l.id;
      insert into public.lead_eventi (lead_id, autore, stato, nota)
      values (l.id, null, null, format('Riassegnato in automatico: nessuno stato segnato entro %s ore da %s. Ora è di %s.',
                                       p_ore, coalesce(vecchio.nome, vecchio.email, 'chi lo aveva'), coalesce(nuovo.nome, nuovo.email)));
    end if;

    lead_id := l.id; canale := l.canale; fonte := l.fonte; creato_il := l.creato_il;
    cliente_nome := l.cliente_nome; cliente_telefono := l.cliente_telefono; cliente_email := l.cliente_email;
    cliente_zona := l.cliente_zona; messaggio := l.messaggio;
    da_nome := coalesce(vecchio.nome, vecchio.email); da_email := lower(vecchio.email); da_team := vecchio.team;
    a_nome := coalesce(nuovo.nome, nuovo.email); a_email := lower(nuovo.email); a_team := nuovo.team;
    return next;
  end loop;
end $$;
revoke execute on function public.riassegna_lead_scaduti(integer, boolean) from public, anon, authenticated;
grant execute on function public.riassegna_lead_scaduti(integer, boolean) to service_role;

-- Controllo ogni 15 minuti.
select cron.unschedule('lead-riassegnazione-15m') where exists (select 1 from cron.job where jobname = 'lead-riassegnazione-15m');
select cron.schedule('lead-riassegnazione-15m', '*/15 * * * *', $cron$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/lead-riassegnazione',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"esegui"}'::jsonb,
    timeout_milliseconds := 60000)
$cron$);
