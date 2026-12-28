-- Richiami di Roberto agli agenti: dati mancanti in «La mia giornata» e in Vendilo, con scadenza e solleciti (29/12/2026).
-- DA ESEGUIRE solo con l'ok di Nicola. Nasce SPENTO: attivo = false.
-- Niente nomi, telefoni o email di clienti: solo codici Vendilo, via dell'incarico e dato che manca.
create table if not exists public.richiami_config (
  id boolean primary key default true check (id),
  attivo boolean not null default false,
  dal date not null default '2026-12-30',        -- i diari mancanti prima di questa data non contano
  prova_fino timestamptz,                         -- la prova (solo a info@) funziona fino a qui
  contatti_minimi int not null default 10,        -- sotto questa soglia non si confronta il diario con Vendilo
  giorni_nuovo int not null default 2,            -- giorni lavorativi per un dato mancante in Vendilo
  giorni_arretrato int not null default 5);       -- giorni lavorativi per gli incarichi già in archivio
insert into public.richiami_config (id) values (true) on conflict do nothing;

create table if not exists public.richiami (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('diario','compito','crm','followup','proprietario','mandato','appuntamento')),
  rif text not null,
  testo text not null check (length(testo) <= 300),
  aperto_il date not null,
  scadenza date not null,
  visto_il date not null,
  chiuso_il date,
  avvisi int not null default 0,
  ultimo_avviso date);
create unique index if not exists richiami_aperti on public.richiami (user_id, tipo, rif) where chiuso_il is null;
create table if not exists public.richiami_invii (
  giorno date not null, destinatario text not null, esito text not null default 'preso',
  creato_il timestamptz not null default now(), primary key (giorno, destinatario));
alter table public.richiami_config enable row level security;
alter table public.richiami enable row level security;
alter table public.richiami_invii enable row level security;
revoke all on public.richiami_config, public.richiami, public.richiami_invii from public, anon, authenticated;
grant select, insert, update on public.richiami_config, public.richiami, public.richiami_invii to service_role;

create or replace function public.richiami_lavorativo(g date) returns boolean language sql stable set search_path = '' as $$
  select extract(isodow from g) < 6
    and to_char(g, 'MM-DD') not in ('01-01','01-06','04-25','05-01','06-02','08-15','09-19','11-01','12-08','12-24','12-25','12-26','12-31')
    and not exists (select 1 from public.giorni_chiusura c where c.giorno = g) $$;
-- Giorni lavorativi dopo a, fino a b compreso, senza le assenze giustificate della persona.
create or replace function public.richiami_giorni(u uuid, a date, b date) returns int language sql stable set search_path = '' as $$
  select count(*)::int from generate_series(a + 1, b, interval '1 day') s
  where public.richiami_lavorativo(s::date)
    and not exists (select 1 from public.giornata_presenze x where x.user_id = u and x.data = s::date and x.assenza is not null) $$;
create or replace function public.richiami_piu(g date, n int) returns date language sql stable set search_path = '' as $$
  select max(q.d) from (select s::date d from generate_series(g + 1, g + n * 3 + 15, interval '1 day') s where public.richiami_lavorativo(s::date) order by s limit n) q $$;

-- Aggiorna un richiamo: lo apre se è nuovo, altrimenti segna che oggi manca ancora. La scadenza non si sposta mai.
create or replace function public.richiami_apri(u uuid, t text, r text, x text, oggi date, scade date) returns void language sql set search_path = '' as $$
  insert into public.richiami (user_id, tipo, rif, testo, aperto_il, scadenza, visto_il) values (u, t, r, left(x, 300), oggi, scade, oggi)
  on conflict (user_id, tipo, rif) where chiuso_il is null do update set visto_il = excluded.visto_il, testo = excluded.testo $$;

-- Vendilo: la chiama la routine cloud dopo aver letto gli incarichi e gli appuntamenti.
-- p_voci: [{agente_id, tipo, rif, testo, arretrato}]. p_controllati: i riferimenti («tipo:rif») letti davvero oggi.
-- Un richiamo si chiude solo se il suo riferimento è stato controllato oggi e il dato non manca più.
create or replace function public.richiami_vendilo(p_voci jsonb, p_controllati text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare oggi date := (now() at time zone 'Europe/Rome')::date; c public.richiami_config; v record; u uuid; aperti int := 0; senza int := 0; chiusi int;
begin
  select * into c from public.richiami_config;
  for v in select * from jsonb_to_recordset(coalesce(p_voci, '[]')) as z(agente_id int, tipo text, rif text, testo text, arretrato boolean) loop
    if v.tipo is null or v.tipo not in ('proprietario','mandato','appuntamento') or coalesce(v.rif, '') = '' or coalesce(v.testo, '') = '' then raise exception 'Voce non valida: %', v.tipo; end if;
    if v.testo ~ '@' or v.testo ~ '[0-9]{8,}' then raise exception 'Il testo contiene un recapito'; end if;
    select a.user_id into u from public.vendilo_agenti a join public.profiles p on p.id = a.user_id
      where a.agente_id = v.agente_id and p.attivo and p.ruolo::text in ('agente','manager') and p.email ilike '%@fondocasa.it';
    if u is null then senza := senza + 1; continue; end if;
    perform public.richiami_apri(u, v.tipo, v.rif, v.testo, oggi, case when v.tipo = 'appuntamento' then oggi
      else public.richiami_piu(oggi, case when coalesce(v.arretrato, false) then c.giorni_arretrato else c.giorni_nuovo end) end);
    aperti := aperti + 1;
  end loop;
  update public.richiami r set chiuso_il = oggi where r.chiuso_il is null and r.tipo in ('proprietario','mandato','appuntamento')
    and (r.tipo || ':' || r.rif) = any (coalesce(p_controllati, '{}')) and r.visto_il < oggi;
  get diagnostics chiusi = row_count;
  -- Passato a un altro agente: il vecchio richiamo si chiude.
  update public.richiami r set chiuso_il = oggi where r.chiuso_il is null and r.visto_il < oggi and r.tipo in ('proprietario','mandato','appuntamento')
    and exists (select 1 from public.richiami n where n.tipo = r.tipo and n.rif = r.rif and n.user_id <> r.user_id and n.visto_il = oggi and n.chiuso_il is null);
  return jsonb_build_object('aperti', aperti, 'chiusi', chiusi, 'senza_profilo', senza);
end $$;

-- Area Agenti: ricalcola diario, compiti, confronto con Vendilo e follow-up. Chiude quello che è stato sistemato.
create or replace function public.richiami_aggiorna(oggi date) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.richiami_config; r record;
begin
  select * into c from public.richiami_config;
  for r in
    with p as (select id from public.profiles where attivo and ruolo::text = 'agente' and email ilike '%@fondocasa.it'),
    g as (select s::date d from generate_series(greatest(c.dal, oggi - 14), oggi - 1, interval '1 day') s where public.richiami_lavorativo(s::date))
    select p.id u, 'diario' t, g.d::text rif, 'La mia giornata di ' || to_char(g.d, 'DD/MM') || ': diario non compilato (contatti e ore)' x
      from p cross join g
      left join public.produttivita_giorno d on d.user_id = p.id and d.data = g.d
      left join public.giornata_presenze a on a.user_id = p.id and a.data = g.d
      where a.assenza is null and coalesce(d.contatti, 0) + coalesce(d.ore, 0) = 0
    union all
    select p.id, 'crm', g.d::text, 'Vendilo, ' || to_char(g.d, 'DD/MM') || ': nel diario hai segnato ' || d.contatti || ' contatti, in Vendilo non risultano chiamate, notizie o incarichi'
      from p cross join g
      join public.produttivita_giorno d on d.user_id = p.id and d.data = g.d and d.contatti >= c.contatti_minimi
      join public.vendilo_attivita_giorno v on v.user_id = p.id and v.data = g.d and v.attivita = 0
      -- si chiude appena l'agente registra qualcosa in Vendilo in un giorno successivo
      where not exists (select 1 from public.vendilo_attivita_giorno k where k.user_id = p.id and k.data > g.d and k.attivita > 0)
    union all
    select p.id, 'compito', k.id::text, 'Compito scaduto il ' || to_char(k.scadenza, 'DD/MM') || ': ' || k.testo
      from p join public.compiti_assegnati k on k.user_id = p.id and k.fatto_il is null and not k.annullato and k.scadenza < oggi
    union all
    select p.id, 'followup', l.id::text, 'Lead ' || l.id || ': da richiamare il ' || to_char(l.follow_up_il, 'DD/MM') || ', stato non aggiornato in «I miei lead»'
      from p join public.lead_assegnazioni l on l.user_id = p.id and l.stato = 'follow_up' and l.follow_up_il < oggi
  loop
    -- un compito può contenere un recapito scritto a mano: nel richiamo non si riporta
    perform public.richiami_apri(r.u, r.t, r.rif, case when r.x ~ '@|[0-9]{8,}' then split_part(r.x, ':', 1) || ': aprilo in «La mia giornata»' else r.x end, oggi, oggi);
  end loop;
  update public.richiami set chiuso_il = oggi where chiuso_il is null and tipo in ('diario','crm','compito','followup') and visto_il < oggi;
end $$;

-- Elenco del giorno. Dati di Vendilo solo se riletti oggi. Chi oggi è assente non riceve nulla.
-- ritardo = giorni lavorativi oltre la scadenza. Livello: 1 avviso, 2 scaduto (Team Manager), 3 scaduto da 3 giorni (anche store).
drop function if exists public.richiami_elenco(date);
create or replace function public.richiami_elenco(oggi date)
returns table (id bigint, user_id uuid, nome text, email text, team text, ruolo text, tipo text, testo text, scadenza date, ritardo int, livello int, avvisi int, da_mandare boolean)
language sql stable security definer set search_path = '' as $$
  with q as (select r.*, p.nome, p.email, p.team, p.ruolo::text ruolo, public.richiami_giorni(r.user_id, r.scadenza, oggi) rit
    from public.richiami r join public.profiles p on p.id = r.user_id
    where r.chiuso_il is null and r.visto_il = oggi and p.attivo and p.email ilike '%@fondocasa.it'
      and not exists (select 1 from public.giornata_presenze a where a.user_id = r.user_id and a.data = oggi and a.assenza is not null))
  select q.id, q.user_id, q.nome, q.email, q.team, q.ruolo, q.tipo, q.testo, q.scadenza, q.rit,
    case when q.rit = 0 then 1 when q.rit < 3 then 2 else 3 end, q.avvisi,
    -- si scrive se c'è qualcosa di nuovo, in scadenza oggi o scaduto
    bool_or(q.avvisi = 0 or q.scadenza <= oggi) over (partition by q.user_id)
  from q order by q.nome, q.scadenza, q.tipo, q.id $$;

create or replace function public.richiami_avvisati(p_ids bigint[], oggi date) returns void language sql security definer set search_path = '' as $$
  update public.richiami set avvisi = avvisi + 1, ultimo_avviso = oggi where id = any (p_ids) and ultimo_avviso is distinct from oggi $$;

revoke all on function public.richiami_lavorativo(date), public.richiami_giorni(uuid, date, date), public.richiami_piu(date, int),
  public.richiami_apri(uuid, text, text, text, date, date), public.richiami_vendilo(jsonb, text[]), public.richiami_aggiorna(date),
  public.richiami_elenco(date), public.richiami_avvisati(bigint[], date) from public, anon, authenticated;
grant execute on function public.richiami_lavorativo(date), public.richiami_vendilo(jsonb, text[]), public.richiami_aggiorna(date), public.richiami_elenco(date), public.richiami_avvisati(bigint[], date) to service_role;

-- Alle 10 di Roma (8 o 9 UTC): la funzione lavora solo quando a Roma sono le 10 di un giorno lavorativo.
select cron.schedule('richiami-agenti-10', '0 8,9 * * 1-5', $cron$
  select net.http_post(url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/richiami-agenti',
    headers := '{"Content-Type":"application/json"}'::jsonb, body := '{"azione":"invia"}'::jsonb, timeout_milliseconds := 120000)
$cron$);
-- Accendere: update public.richiami_config set attivo = true, dal = <primo giorno>;   Spegnere: attivo = false.
