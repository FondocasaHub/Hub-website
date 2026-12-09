-- Area Agenti · Lavorazione dei lead assegnati (richiesta di Nicola del 9/12/2026)
--
-- Ogni lead assegnato da assegna_lead diventa una scheda di lavoro per l'agente:
-- dati del cliente presi dal modulo, stato (nuovo → chiamato → appuntamento →
-- valutazione consegnata → incarico, oppure follow up / KO) e storico dei passi.
-- Lo vedono e lo aggiornano: l'agente che l'ha ricevuto, il manager del suo team e l'admin
-- (store manager), cioè le stesse persone di vedo_produttivita().
-- Follow up: data del richiamo obbligatoria. KO: motivo obbligatorio da una lista.
-- Make passa l'intero modulo in p_dettagli; nome, zona e messaggio si ricavano qui.
-- Applicare dopo area-agenti-lead-meritocratici.sql.

-- 1) Colonne di lavoro sul registro delle assegnazioni.
alter table public.lead_assegnazioni
  add column if not exists cliente_nome text,
  add column if not exists cliente_telefono text,
  add column if not exists cliente_email text,
  add column if not exists cliente_zona text,
  add column if not exists messaggio text,
  add column if not exists dettagli jsonb,
  add column if not exists stato text not null default 'nuovo',
  add column if not exists follow_up_il date,
  add column if not exists ko_motivo text,
  add column if not exists stato_aggiornato_il timestamptz;

alter table public.lead_assegnazioni drop constraint if exists lead_assegnazioni_stato_check;
alter table public.lead_assegnazioni add constraint lead_assegnazioni_stato_check
  check (stato in ('nuovo', 'chiamato', 'appuntamento', 'valutazione', 'incarico', 'follow_up', 'ko'));
create index if not exists lead_assegnazioni_utente_stato on public.lead_assegnazioni (user_id, stato, creato_il desc);

-- 2) Storico dei passi (chi, quando, cosa).
create table if not exists public.lead_eventi (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.lead_assegnazioni(id) on delete cascade,
  creato_il timestamptz not null default now(),
  autore uuid references public.profiles(id) default auth.uid(),
  stato text,
  nota text,
  follow_up_il date,
  ko_motivo text
);
create index if not exists lead_eventi_lead on public.lead_eventi (lead_id, creato_il);
alter table public.lead_eventi enable row level security;
drop policy if exists lead_eventi_lettura on public.lead_eventi;
create policy lead_eventi_lettura on public.lead_eventi for select to authenticated
  using (exists (select 1 from public.lead_assegnazioni a where a.id = lead_id and public.vedo_produttivita(a.user_id)));
-- Nessuna scrittura diretta: si passa da aggiorna_lead().

-- 3) Aggiornamento dello stato, con controlli.
create or replace function public.aggiorna_lead(p_id bigint, p_stato text, p_nota text default null,
                                                p_follow_up date default null, p_ko_motivo text default null)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  l public.lead_assegnazioni;
begin
  select * into l from public.lead_assegnazioni where id = p_id for update;
  if not found or not public.vedo_produttivita(l.user_id) then raise exception 'Lead non trovato'; end if;
  if p_stato not in ('nuovo', 'chiamato', 'appuntamento', 'valutazione', 'incarico', 'follow_up', 'ko') then
    raise exception 'Stato non valido: %', p_stato;
  end if;
  if p_stato = 'follow_up' and p_follow_up is null then raise exception 'Per il follow up indica la data del richiamo'; end if;
  if p_stato = 'ko' and coalesce(p_ko_motivo, '') not in ('Non risponde', 'Non interessato', 'Già con altra agenzia', 'Fuori zona', 'Altro') then
    raise exception 'Per il KO scegli il motivo';
  end if;
  if p_stato = 'ko' and p_ko_motivo = 'Altro' and nullif(trim(coalesce(p_nota, '')), '') is null then
    raise exception 'Per il KO «Altro» scrivi il motivo nella nota';
  end if;

  update public.lead_assegnazioni set
    stato = p_stato,
    follow_up_il = case when p_stato = 'follow_up' then p_follow_up end,
    ko_motivo = case when p_stato = 'ko' then p_ko_motivo end,
    stato_aggiornato_il = now()
  where id = p_id;

  insert into public.lead_eventi (lead_id, autore, stato, nota, follow_up_il, ko_motivo)
  values (p_id, auth.uid(), p_stato, nullif(trim(coalesce(p_nota, '')), ''),
          case when p_stato = 'follow_up' then p_follow_up end, case when p_stato = 'ko' then p_ko_motivo end);
end $$;
revoke execute on function public.aggiorna_lead(bigint, text, text, date, text) from public, anon;
grant execute on function public.aggiorna_lead(bigint, text, text, date, text) to authenticated;

-- 4) assegna_lead salva anche i dati del cliente (p_dettagli = il modulo intero, da Make).
--    Le chiamate con i soli 4 parametri di prima continuano a funzionare.
--    Stesso cliente entro 30 giorni: nessuna scheda nuova, un passo nello storico di quella esistente.
drop function if exists public.assegna_lead(text, text, text, text);
create or replace function public.assegna_lead(p_canale text, p_fonte text default null,
                                               p_email text default null, p_telefono text default null,
                                               p_dettagli jsonb default null)
returns table (user_id uuid, nome text, email text, email_invio text, team text, rating numeric, quota numeric,
               gia_assegnato boolean, lead_id bigint)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  c public.lead_canali;
  inizio_mese date := date_trunc('month', now() at time zone 'Europe/Rome')::date;
  dal date := (inizio_mese - interval '1 month')::date;
  al date := inizio_mese - 1;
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

  -- Stesso cliente negli ultimi 30 giorni: stessa persona, se è ancora valida.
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
    with partecipanti as (
      select p.id, greatest(coalesce(ra.rating, 0), c.rating_minimo) as peso, ra.rating
      from public.profiles p
      left join public.rating_agenti_calcolo(dal, al) ra on ra.user_id = p.id
      where public.lead_partecipante_valido(p)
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
    select k.id, k.rating, round(k.quota, 4) into scelto, r, q
    from calcolo k, tot
    order by (k.quota * (tot.n + 1) - k.ricevuti) desc, k.ricevuti, k.quota desc, random()
    limit 1;
    if scelto is null then raise exception 'Nessun partecipante attivo per il canale %', p_canale; end if;
  end if;

  -- Le prove (fonte con «prova») si calcolano ma non si registrano: non spostano le quote e non creano schede.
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

-- 5) Letture per la pagina «I miei lead» (i profili non sono leggibili dai manager:
--    le funzioni aggiungono nome e team dell'agente rispettando vedo_produttivita).
create or replace function public.lead_da_lavorare()
returns table (id bigint, creato_il timestamptz, canale text, fonte text, user_id uuid, agente_nome text, agente_team text,
               cliente_nome text, cliente_telefono text, cliente_email text, cliente_zona text, messaggio text, dettagli jsonb,
               stato text, follow_up_il date, ko_motivo text, stato_aggiornato_il timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, a.creato_il, a.canale, a.fonte, a.user_id, p.nome, p.team,
         a.cliente_nome, a.cliente_telefono, a.cliente_email, a.cliente_zona, a.messaggio, a.dettagli,
         a.stato, a.follow_up_il, a.ko_motivo, a.stato_aggiornato_il
  from public.lead_assegnazioni a join public.profiles p on p.id = a.user_id
  where public.vedo_produttivita(a.user_id)
  order by a.creato_il desc
  limit 1000;
$$;
revoke execute on function public.lead_da_lavorare() from public, anon;
grant execute on function public.lead_da_lavorare() to authenticated;

create or replace function public.lead_storico(p_id bigint)
returns table (creato_il timestamptz, autore_nome text, stato text, nota text, follow_up_il date, ko_motivo text)
language sql stable security definer set search_path = public as $$
  select e.creato_il, coalesce(p.nome, 'Sistema'), e.stato, e.nota, e.follow_up_il, e.ko_motivo
  from public.lead_eventi e
  join public.lead_assegnazioni a on a.id = e.lead_id
  left join public.profiles p on p.id = e.autore
  where e.lead_id = p_id and public.vedo_produttivita(a.user_id)
  order by e.creato_il desc;
$$;
revoke execute on function public.lead_storico(bigint) from public, anon;
grant execute on function public.lead_storico(bigint) to authenticated;
