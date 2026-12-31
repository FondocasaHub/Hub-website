-- Area Agenti — Chiamate del presidio (chieste da Nicola il 30 e 31/12/2026).
-- Chi è di turno registra chi telefona per gli annunci di tutto lo store. Da una chiamata nascono da 1 a 3 lead:
--   acquisto: alla buyer dell'immobile (o del team), in copia il listing agent;
--   vendita:  se il cliente chiama per un nostro immobile, al listing agent di quell'immobile;
--             se chiama solo per vendere, a chi è di presidio;
--   mutuo:    ad Angela Chiocca (destinatario fisso del canale mutuo); se il listing agent dell'immobile è anche
--             consulente del credito (oggi Vincenzo Di Pinto), il lead resta a lui.
-- Ogni email va in copia al Team Manager di riferimento e allo Store Manager.
-- I lead di vendita del presidio hanno un canale proprio, «presidio-vendita»: non passano mai a un collega in automatico
-- (il canale listing dopo 12 ore riassegna), ma dopo 12 ore senza stato parte il sollecito come per le buyer.
-- Si scrive solo dalle funzioni qui sotto. Email: Edge Function "notifica-chiamata".

create table if not exists public.presidio_chiamate (
  id bigint generated always as identity primary key,
  creato_il timestamptz not null default now(),
  giorno date not null default (now() at time zone 'Europe/Rome')::date,
  autore uuid not null references public.profiles(id),
  presidio_id uuid not null references public.profiles(id),
  nome text not null check (char_length(nome) between 1 and 80),
  cognome text not null check (char_length(cognome) between 1 and 80),
  telefono text not null check (char_length(telefono) <= 25),
  email text check (char_length(email) <= 160),
  acquista boolean not null,
  vende boolean not null,
  mutuo boolean not null,
  immobile_id bigint references public.immobili(id) on delete set null,
  immobile text check (char_length(immobile) <= 200),
  fuori_elenco boolean not null default false,
  listing_id uuid references public.profiles(id),
  casa_da_vendere text check (char_length(casa_da_vendere) <= 200),
  note text check (char_length(note) <= 1000),
  consenso_marketing boolean not null default false,
  lead jsonb not null default '{}'::jsonb,          -- { "acquisto": id, "vendita": id, "mutuo": id }
  email_inviate text[] not null default '{}',
  check (acquista or vende or mutuo),
  check (not acquista or immobile is not null)
);
create index if not exists presidio_chiamate_giorno on public.presidio_chiamate (giorno desc);
create index if not exists presidio_chiamate_autore on public.presidio_chiamate (autore);
create index if not exists presidio_chiamate_presidio on public.presidio_chiamate (presidio_id);
create index if not exists presidio_chiamate_immobile on public.presidio_chiamate (immobile_id);
create index if not exists presidio_chiamate_listing on public.presidio_chiamate (listing_id);
alter table public.presidio_chiamate enable row level security;
revoke all on public.presidio_chiamate from anon, authenticated;

insert into public.lead_canali (canale, modo, livelli, fisso_user, sollecito, note)
values ('presidio-vendita', 'fisso', null, null, true,
        'Chi chiama in presidio e deve vendere: al listing agent dell''immobile, o a chi è di turno se chiama solo per vendere. Mai riassegnati (Nicola, 31/12/2026)')
on conflict (canale) do nothing;

-- Può registrare chiamate: chi è di turno oggi e lo Store Manager.
create or replace function public.presidio_posso_registrare() returns boolean
language sql stable security definer set search_path = public as $$
  select public.mio_ruolo() is not null and (public.sono_admin() or exists (
    select 1 from public.presidi where giorno = (now() at time zone 'Europe/Rome')::date and user_id = auth.uid()))
$$;

-- Indirizzo di lavoro: solo caselle @fondocasa.it, altrimenti quella dello store (come assegna_lead).
create or replace function public.presidio_email_di(p_id uuid) returns text
language sql stable security definer set search_path = public as $$
  select case when p.email ilike '%@fondocasa.it' then lower(p.email) else 'na.vomero@fondocasa.it' end
  from public.profiles p where p.id = p_id and public.lead_partecipante_valido(p)
$$;

-- Elenchi della scheda: immobili non venduti di tutto lo store e listing agent (per «Non in elenco»).
create or replace function public.presidio_scelte() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.presidio_posso_registrare() then return null; end if;
  return jsonb_build_object(
    'immobili', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'indirizzo', i.indirizzo, 'zona', i.zona,
                    'riferimento', i.riferimento_vendilo, 'listing', l.nome) order by lower(i.indirizzo), i.id)
                  from public.immobili i join public.profiles l on l.id = i.listing_id
                  where i.stato in ('attivo', 'in trattativa') and lower(trim(i.riferimento_vendilo)) <> 'prova'), '[]'::jsonb),
    'listing', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.nome) order by p.nome)
                  from public.profiles p where 'listing' = any (p.ruoli_extra) and p.team is not null
                    and public.lead_partecipante_valido(p)), '[]'::jsonb));
end $$;

-- Interna: crea il lead, o aggiunge la chiamata a quello ancora aperto dello stesso cliente con la stessa persona.
create or replace function public.presidio_crea_lead(p_canale text, p_user uuid, p_c public.presidio_chiamate, p_zona text, p_testo text, p_dettagli jsonb)
returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare v bigint; cifre text := right(regexp_replace(p_c.telefono, '\D', '', 'g'), 9);
begin
  if p_user is null then raise exception 'Manca il destinatario del lead: avvisa lo Store Manager'; end if;
  perform pg_advisory_xact_lock(hashtext('presidio_lead:' || p_canale || p_user::text));
  select a.id into v from public.lead_assegnazioni a
  where a.canale = p_canale and a.user_id = p_user and a.stato not in ('incarico', 'ko') and a.creato_il > now() - interval '30 days'
    and (right(regexp_replace(coalesce(a.cliente_telefono, ''), '\D', '', 'g'), 9) = cifre or lower(a.cliente_email) = p_c.email)
  order by a.id desc limit 1;
  if v is not null then
    insert into public.lead_eventi (lead_id, autore, stato, nota) values (v, p_c.autore, null, 'Il cliente ha chiamato di nuovo. ' || p_testo);
    return v;
  end if;
  insert into public.lead_assegnazioni (canale, fonte, user_id, chiave_lead, cliente_nome, cliente_telefono, cliente_email, cliente_zona, messaggio, dettagli)
  values (p_canale, 'presidio', p_user, encode(digest(p_canale || ':' || coalesce(p_c.email, regexp_replace(p_c.telefono, '[^\d+]', '', 'g')), 'sha256'), 'hex'),
          p_c.nome || ' ' || p_c.cognome, p_c.telefono, p_c.email, left(p_zona, 200), p_testo, p_dettagli)
  returning id into v;
  return v;
end $$;

create or replace function public.presidio_registra_chiamata(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  c public.presidio_chiamate;
  i public.immobili;
  l public.profiles;
  v_oggi date := (now() at time zone 'Europe/Rome')::date;
  v_team text; v_zona text; v_buyer uuid; v_vendita uuid; v_credito uuid;
  v_testo text; v_dett jsonb; v_lead jsonb := '{}'::jsonb;
begin
  if not public.presidio_posso_registrare() then raise exception 'La scheda chiamate è aperta solo a chi è di presidio oggi'; end if;
  c.autore := auth.uid(); c.fuori_elenco := false;
  select user_id into c.presidio_id from public.presidi where giorno = v_oggi;
  c.presidio_id := coalesce(c.presidio_id, c.autore);
  c.nome := nullif(trim(p->>'nome'), ''); c.cognome := nullif(trim(p->>'cognome'), '');
  c.telefono := regexp_replace(coalesce(p->>'telefono', ''), '[^\d+]', '', 'g');
  c.telefono := regexp_replace(c.telefono, '^00', '+');
  if c.telefono ~ '^3\d{8,9}$' or c.telefono ~ '^0\d{5,10}$' then c.telefono := '+39' || c.telefono; end if;
  c.email := lower(nullif(trim(p->>'email'), ''));
  c.acquista := coalesce((p->>'acquista')::boolean, false);
  c.vende := coalesce((p->>'vende')::boolean, false);
  c.mutuo := coalesce((p->>'mutuo')::boolean, false);
  c.consenso_marketing := coalesce((p->>'consenso_marketing')::boolean, false);
  c.casa_da_vendere := case when c.vende then nullif(trim(p->>'casa_da_vendere'), '') end;
  c.note := nullif(trim(p->>'note'), '');
  if c.nome is null or c.cognome is null then raise exception 'Scrivi nome e cognome'; end if;
  if c.telefono !~ '^\+\d{8,15}$' then raise exception 'Controlla il numero di telefono'; end if;
  if c.email is not null and c.email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Controlla l''email'; end if;
  if not (c.acquista or c.vende or c.mutuo) then raise exception 'Indica se il cliente vuole acquistare, vendere o fare un mutuo'; end if;

  if c.acquista then
    if nullif(p->>'immobile_id', '') is not null then
      select * into i from public.immobili where id = (p->>'immobile_id')::bigint and stato in ('attivo', 'in trattativa');
      if i.id is null then raise exception 'Immobile non trovato: ricarica la pagina'; end if;
      c.immobile_id := i.id; c.immobile := left(i.indirizzo, 200); c.listing_id := i.listing_id; v_team := i.team; v_zona := i.zona;
    else
      c.fuori_elenco := true;
      c.immobile := nullif(trim(p->>'immobile'), '');
      if c.immobile is null then raise exception 'Scrivi indirizzo o descrizione dell''immobile'; end if;
      select * into l from public.profiles x where x.id = nullif(p->>'listing_id', '')::uuid and 'listing' = any (x.ruoli_extra)
        and x.team is not null and public.lead_partecipante_valido(x);
      if l.id is null then raise exception 'Scegli il listing agent dell''immobile'; end if;
      c.listing_id := l.id; v_team := l.team;
    end if;
    select b.id into v_buyer from public.profiles b
    where public.lead_partecipante_valido(b) and b.id in (i.buyer_id, (select t.buyer_id from public.team_assegnazioni t where t.team = v_team))
    order by (b.id = i.buyer_id) desc nulls last limit 1;
  end if;
  select * into l from public.profiles x where x.id = c.listing_id and public.lead_partecipante_valido(x);

  -- vendita: listing dell'immobile (se non è più attivo, il manager del team); chiamata solo per vendere: chi è di presidio
  if not c.acquista then v_vendita := c.presidio_id;
  else v_vendita := coalesce(l.id, (select m.id from public.profiles m where m.team = v_team
         and m.livello in ('team_manager', 'store_manager') and public.lead_partecipante_valido(m) limit 1));
  end if;
  if 'credito' = any (l.ruoli_extra) then v_credito := l.id;
  else select k.fisso_user into v_credito from public.lead_canali k join public.profiles x on x.id = k.fisso_user
         where k.canale = 'mutuo' and public.lead_partecipante_valido(x);
  end if;

  insert into public.presidio_chiamate (giorno, autore, presidio_id, nome, cognome, telefono, email, acquista, vende, mutuo, immobile_id, immobile,
                                        fuori_elenco, listing_id, casa_da_vendere, note, consenso_marketing)
  values (v_oggi, c.autore, c.presidio_id, c.nome, c.cognome, c.telefono, c.email, c.acquista, c.vende, c.mutuo, c.immobile_id, c.immobile,
          c.fuori_elenco, c.listing_id, c.casa_da_vendere, c.note, c.consenso_marketing) returning * into c;

  v_testo := concat_ws(E'\n',
    'Chiamata in presidio del ' || to_char(v_oggi, 'DD/MM/YYYY') || ', raccolta da ' || (select nome from public.profiles where id = c.autore) || '.',
    'Il cliente: ' || concat_ws(', ', case when c.acquista then 'vuole acquistare' end, case when c.vende then 'deve vendere casa' end,
                                case when c.mutuo then 'deve fare il mutuo' end) || '.',
    'Immobile di interesse: ' || c.immobile || case when c.fuori_elenco then ' (non in elenco)' else '' end
      || coalesce(' (listing agent ' || (select nullif(nome, '') from public.profiles where id = c.listing_id) || ')', ''),
    'Casa da vendere: ' || c.casa_da_vendere, 'Note: ' || c.note);
  v_dett := jsonb_strip_nulls(jsonb_build_object('chiamata_id', c.id, 'marketing_consent', case when c.consenso_marketing then 'Sì' else 'No' end));

  if c.acquista then v_lead := v_lead || jsonb_build_object('acquisto',
    public.presidio_crea_lead('buyer', v_buyer, c, coalesce(v_zona, c.immobile), v_testo, v_dett)); end if;
  if c.vende then v_lead := v_lead || jsonb_build_object('vendita',
    public.presidio_crea_lead('presidio-vendita', v_vendita, c, c.casa_da_vendere, v_testo, v_dett)); end if;
  if c.mutuo then v_lead := v_lead || jsonb_build_object('mutuo',
    public.presidio_crea_lead('mutuo', v_credito, c, coalesce(v_zona, c.immobile), v_testo, v_dett)); end if;
  update public.presidio_chiamate set lead = v_lead where id = c.id;
  return c.id;
end $$;

-- Chi è di turno rivede le sue chiamate di oggi; lo Store Manager quelle di tutti degli ultimi 7 giorni.
create or replace function public.presidio_chiamate_elenco()
returns table(id bigint, creato_il timestamptz, cliente text, telefono text, immobile text, autore_nome text, destinatari jsonb, email_mancanti boolean)
language sql stable security definer set search_path = public as $$
  select c.id, c.creato_il, c.nome || ' ' || c.cognome, c.telefono, c.immobile, a.nome,
    (select jsonb_object_agg(e.key, p.nome) from jsonb_each_text(c.lead) e
       join public.lead_assegnazioni x on x.id = e.value::bigint join public.profiles p on p.id = x.user_id),
    exists (select 1 from jsonb_object_keys(c.lead) k where not k = any (c.email_inviate))
  from public.presidio_chiamate c join public.profiles a on a.id = c.autore
  where public.mio_ruolo() is not null
    and ((c.autore = auth.uid() and c.giorno = (now() at time zone 'Europe/Rome')::date)
      or (public.sono_admin() and c.giorno > (now() at time zone 'Europe/Rome')::date - 7))
  order by c.creato_il desc
$$;

-- Email ancora da mandare per una chiamata: una per lead, con destinatari (a) e copia (cc).
-- In copia, sempre: Store Manager e Team Manager di riferimento (team dell'immobile; senza immobile, team di chi è di presidio).
-- Chi ha registrato la chiamata non riceve l'avviso di un lead assegnato a sé stesso.
create or replace function public.presidio_chiamata_da_notificare(p_id bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('cliente', c.nome || ' ' || c.cognome, 'telefono', c.telefono, 'email', c.email, 'immobile', c.immobile,
    'fuori_elenco', c.fuori_elenco, 'listing', (select nome from public.profiles where id = c.listing_id),
    'acquista', c.acquista, 'vende', c.vende, 'mutuo', c.mutuo, 'casa_da_vendere', c.casa_da_vendere, 'note', c.note,
    'raccolta_da', (select nome from public.profiles where id = c.autore),
    'invii', coalesce((select jsonb_agg(jsonb_build_object('tipo', e.key, 'lead_id', x.id, 'assegnato', p.nome,
        'a', case when x.user_id = c.autore then '[]'::jsonb else to_jsonb(array_remove(array[public.presidio_email_di(x.user_id)], null)) end,
        'cc', coalesce((select jsonb_agg(distinct public.presidio_email_di(q.id)) from public.profiles q
               where q.id <> x.user_id and public.lead_partecipante_valido(q)
                 and ((q.id = c.listing_id and e.key in ('acquisto', 'vendita'))
                   or q.livello = 'store_manager'
                   or (q.livello = 'team_manager' and q.team = coalesce(i.team,
                        (select team from public.profiles where id = coalesce(c.listing_id, c.presidio_id)))))), '[]'::jsonb)) order by e.key)
      from jsonb_each_text(c.lead) e join public.lead_assegnazioni x on x.id = e.value::bigint join public.profiles p on p.id = x.user_id
      where not e.key = any (c.email_inviate)), '[]'::jsonb))
  from public.presidio_chiamate c left join public.immobili i on i.id = c.immobile_id
  where c.id = p_id and public.mio_ruolo() is not null and (c.autore = auth.uid() or public.sono_admin())
$$;

create or replace function public.presidio_chiamata_notificata(p_id bigint, p_tipo text) returns void
language sql security definer set search_path = public as $$
  update public.presidio_chiamate set email_inviate = array_append(email_inviate, p_tipo)
  where id = p_id and public.mio_ruolo() is not null and (autore = auth.uid() or public.sono_admin())
    and lead ? p_tipo and not p_tipo = any (email_inviate)
$$;

revoke all on function public.presidio_posso_registrare(), public.presidio_email_di(uuid), public.presidio_scelte(),
  public.presidio_crea_lead(text, uuid, public.presidio_chiamate, text, text, jsonb), public.presidio_registra_chiamata(jsonb),
  public.presidio_chiamate_elenco(), public.presidio_chiamata_da_notificare(bigint), public.presidio_chiamata_notificata(bigint, text)
  from public, anon, authenticated;
grant execute on function public.presidio_scelte(), public.presidio_registra_chiamata(jsonb), public.presidio_chiamate_elenco(),
  public.presidio_chiamata_da_notificare(bigint), public.presidio_chiamata_notificata(bigint, text) to authenticated;

-- La rotazione 1 a 1 tra le buyer non conta le chiamate del presidio (vanno alla buyer dell'immobile, come i siti SH-NN).
-- Unica differenza rispetto alla versione in uso: la riga con 'presidio'.
create or replace function public.lead_scegli(p_canale text, p_escludi uuid[] default '{}'::uuid[])
returns table(user_id uuid, rating numeric, quota numeric)
language plpgsql stable security definer set search_path to 'public', 'extensions' as $function$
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
      and coalesce(a.fonte, '') <> 'lettera'
      and coalesce(a.fonte, '') <> 'presidio'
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
