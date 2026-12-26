-- Moduli del sito nel registro lead (decisioni di Nicola nella relazione sui lead, 27/12/2026).
--  1. Canali nuovi: lavora (candidature: a turno 1:1 tra i manager Nigido ed Esposito),
--     contatti e partner (Contatti e Partner WeUnit: solo a Nicola Nigido).
--  2. Il promemoria «senza stato» non dipende più dal modo del canale ma dalla colonna sollecito.
--  3. «prova» scritto nella nota vale come prova: niente registro, avviso solo allo store.
--  4. Dai Contatti la pubblicità evidente non entra nel registro (l'email arriva comunque, segnalata).
--  5. moduli_tentativi conserva la copia di ogni richiesta (dati) e se il mancato invio è stato segnalato.

alter table public.lead_canali add column if not exists sollecito boolean not null default false;
update public.lead_canali set sollecito = true where modo = 'alternato';

insert into public.lead_canali (canale, modo, livelli, fisso_user, rating_minimo, note, sollecito)
values
  ('lavora', 'alternato', array['store_manager','team_manager'], null, 10,
   'Candidature (Lavora con noi, Comincia → lavoro): a turno 1 a 1 tra i manager Nigido ed Esposito (Nicola, 27/12/2026)', true),
  ('contatti', 'fisso', null, (select id from public.profiles where livello = 'store_manager' and attivo order by creato_il limit 1), 10,
   'Pagina Contatti: solo a Nicola Nigido (Nicola, 27/12/2026)', true),
  ('partner', 'fisso', null, (select id from public.profiles where livello = 'store_manager' and attivo order by creato_il limit 1), 10,
   'Partner WeUnit: solo a Nicola Nigido (Nicola, 27/12/2026)', true)
on conflict (canale) do nothing;

alter table public.moduli_tentativi add column if not exists dati jsonb;
alter table public.moduli_tentativi add column if not exists avvisato_il timestamptz;

-- «Prova», «prova 2», «test» da soli in uno dei pezzi della nota (la nota può avere in coda «· Fonte: …»).
create or replace function public.lead_nota_prova(p_testo text)
returns boolean language sql immutable set search_path to 'public' as $$
  select exists (select 1 from regexp_split_to_table(coalesce(p_testo, ''), ' · ') t
                 where trim(t) ~* '^(prova|test)(\s+\d+)?[\s.!]*$');
$$;

-- Offerte commerciali ricevute dal modulo Contatti (recensioni, SEO, backlink…). Volutamente stretta:
-- nel dubbio il messaggio entra nel registro.
create or replace function public.lead_forse_pubblicita(p_testo text)
returns boolean language sql immutable set search_path to 'public' as $$
  select coalesce(p_testo, '') ~* '(backlink|link building|guest post|\mSEO\M|google ranking|(boost|improve|increase) your|negative reviews|recensioni negative|growth agency|web design services|si occupa del blog|articolo sponsorizzato)';
$$;

-- Assegnazione: come prima, più prove riconosciute dalla nota e pubblicità dei Contatti fuori dal registro.
CREATE OR REPLACE FUNCTION public.assegna_lead(p_canale text, p_fonte text DEFAULT NULL::text, p_email text DEFAULT NULL::text, p_telefono text DEFAULT NULL::text, p_dettagli jsonb DEFAULT NULL::jsonb)
 RETURNS TABLE(user_id uuid, nome text, email text, email_invio text, team text, rating numeric, quota numeric, gia_assegnato boolean, lead_id bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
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
  v_prova boolean := coalesce(p_fonte, '') ilike '%prova%' or public.lead_nota_prova(v_msg);
  v_pubblicita boolean := p_canale = 'contatti' and public.lead_forse_pubblicita(v_msg);
  scelto uuid; r numeric; q numeric; v_lead bigint;
begin
  if v_cognome is not null and (v_nome is null or position(lower(v_cognome) in lower(v_nome)) = 0) then
    v_nome := trim(coalesce(v_nome, '') || ' ' || v_cognome);
  end if;
  select * into c from public.lead_canali where canale = p_canale;
  if not found then raise exception 'Canale sconosciuto: %', p_canale; end if;
  perform pg_advisory_xact_lock(hashtext('assegna_lead:' || p_canale));
  if chiave is not null and not v_prova and not v_pubblicita then
    select a.id, a.user_id, a.rating, a.quota into v_lead, scelto, r, q from public.lead_assegnazioni a
    join public.profiles p on p.id = a.user_id and public.lead_partecipante_valido(p)
    where a.canale = p_canale and a.chiave_lead = chiave and a.creato_il > now() - interval '30 days'
    order by a.id desc limit 1;
    if scelto is not null then
      insert into public.lead_eventi (lead_id, autore, stato, nota)
      values (v_lead, null, null, 'Il cliente ha scritto di nuovo dal modulo' || coalesce(' «' || left(p_fonte, 60) || '»', '')
              || coalesce(': ' || left(v_msg, 500), ''));
      return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, true, v_lead from public.profiles p where p.id = scelto;
      return;
    end if;
  end if;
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
  if v_prova or v_pubblicita then
    -- niente registro; l'avviso va solo allo store, mai al consulente né al suo Team Manager
    return query select p.id, case when v_pubblicita then 'Possibile pubblicità, non inserita nel registro'
                                   else 'PROVA, non inserita nel registro (sarebbe di ' || p.nome || ')' end,
                        p.email, 'na.vomero@fondocasa.it'::text, null::text, r, q, false, null::bigint
                 from public.profiles p where p.id = scelto;
    return;
  end if;
  insert into public.lead_assegnazioni (canale, fonte, user_id, rating, quota, chiave_lead,
                                          cliente_nome, cliente_telefono, cliente_email, cliente_zona, messaggio, dettagli)
    values (p_canale, left(v_fonte, 60), scelto, r, q, chiave,
            left(v_nome, 120), left(nullif(trim(p_telefono), ''), 40), left(v_email, 160),
            left(v_zona, 200), left(v_msg, 4000), p_dettagli)
    returning id into v_lead;
  return query select p.id, p.nome, p.email, case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end, p.team, r, q, false, v_lead from public.profiles p where p.id = scelto;
end $function$;

-- Promemoria: tutti i canali con sollecito = true (buyer, lavora, contatti, partner).
CREATE OR REPLACE FUNCTION public.sollecita_lead_buyer(p_ore integer DEFAULT 12, p_solo_elenco boolean DEFAULT false)
 RETURNS TABLE(lead_id bigint, canale text, fonte text, creato_il timestamp with time zone, cliente_nome text, cliente_telefono text, cliente_email text, cliente_zona text, messaggio text, a_nome text, a_email text, a_team text, solleciti integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare l record; n int;
begin
  -- Nei giorni di chiusura nessun sollecito (Nicola, 24/12/2026)
  if public.giorno_chiuso((now() at time zone 'Europe/Rome')::date) then
    return;
  end if;
  for l in
    select a.*, p.nome as p_nome, p.email as p_email, p.team as p_team
    from public.lead_assegnazioni a
    join public.lead_canali c on c.canale = a.canale and c.sollecito
    join public.profiles p on p.id = a.user_id
    where a.stato = 'nuovo'
      and coalesce(a.conteggio_da, a.assegnato_il) < now() - make_interval(hours => p_ore)
      and public.ore_aperte_da(coalesce(a.conteggio_da, a.assegnato_il)) >= p_ore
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
