-- Area Agenti — Rubrica HUB 24 "La rubrica di [Nome Cognome]" (richiesta di Nicola del 05/12/2026).
-- Regolamento 2027: ogni mese il collaboratore con il Punteggio Disciplina HUB più alto (100 punti) firma una rubrica
-- sul primo numero del mese di HUB 24. Da eseguire dopo area-agenti-produttivita.sql, area-agenti-cancello.sql e
-- area-agenti-presenze-rating.sql.
--
-- Punteggio (pesi e obiettivi minimi in rubrica_impostazioni):
--   A. Disciplina quotidiana 60: CRM Vendilo 20 · "La mia giornata" 20 · contatti al giorno 20 (obiettivo 50)
--   B. Produttività di ruolo 25: listing appuntamenti di acquisizione (12 al mese) · buyer richieste lavorate
--      (50 al giorno, 15 pt) + appuntamenti fissati (20 a settimana, 10 pt) · credito consulenze (6 a settimana)
--   C. Rating agente 15 (funzione rating_agenti)
-- Ogni voce: peso × min(1, risultato ÷ obiettivo). Gli obiettivi valgono sui giorni operativi (lun-ven senza assenze
-- giustificate), quindi a metà mese il punteggio è già confrontabile. Una voce senza dati nel mese (es. Vendilo non
-- ancora caricato) non conta e il totale viene riproporzionato su 100.
-- Proclamazione: il 1° del mese alle 9 (Roma) la funzione rubrica-proclamazione chiama rubrica_proclama() e manda le
-- email al vincitore, al suo Team Manager e allo Store Manager, più un avviso in Area Agenti.

-- 1) Numeri di ruolo nel diario "La mia giornata"
alter table public.produttivita_giorno
  add column if not exists richieste_lavorate int not null default 0 check (richieste_lavorate between 0 and 1000),
  add column if not exists consulenze int not null default 0 check (consulenze between 0 and 100);

-- 2) Attività registrate su Vendilo per giorno (caricate dal collegamento Vendilo, es. aggiornamento di Jarvis)
create table if not exists public.vendilo_attivita_giorno (
  user_id uuid not null references public.profiles(id) on delete cascade,
  data date not null,
  attivita int not null default 0 check (attivita >= 0),
  aggiornato_il timestamptz not null default now(),
  primary key (user_id, data)
);
alter table public.vendilo_attivita_giorno enable row level security;
drop policy if exists "vendilo attività: vedo le mie, il manager il suo team, l'admin tutte" on public.vendilo_attivita_giorno;
create policy "vendilo attività: vedo le mie, il manager il suo team, l'admin tutte" on public.vendilo_attivita_giorno
  for select to authenticated using (public.vedo_produttivita(user_id));
drop policy if exists "vendilo attività: le carica l'admin" on public.vendilo_attivita_giorno;
create policy "vendilo attività: le carica l'admin" on public.vendilo_attivita_giorno
  for all to authenticated using (public.mio_ruolo() = 'admin') with check (public.mio_ruolo() = 'admin');
revoke all on public.vendilo_attivita_giorno from public, anon;
grant select, insert, update, delete on public.vendilo_attivita_giorno to authenticated;

-- 3) Impostazioni (una riga): pesi, obiettivi minimi, requisiti, ruolo principale di chi ne ha più d'uno
create table if not exists public.rubrica_impostazioni (
  id int primary key default 1 check (id = 1),
  pesi jsonb not null default '{"crm":20,"giornata":20,"contatti":20,"ruolo":25,"rating":15}'::jsonb,
  obiettivi jsonb not null default '{"contatti_giorno":50,"acquisizioni_mese":12,"richieste_giorno":50,"appuntamenti_buyer_settimana":20,"consulenze_settimana":6}'::jsonb,
  presenza_minima numeric not null default 0.8,
  blocchi_massimi int not null default 2,
  ruoli jsonb not null default '{}'::jsonb,   -- { "<user_id>": "listing" | "buyer" | "credito" } deciso dal Team Manager
  attiva_dal date not null default '2027-01-01',
  aggiornato_il timestamptz not null default now()
);
insert into public.rubrica_impostazioni (id) values (1) on conflict (id) do nothing;
alter table public.rubrica_impostazioni enable row level security;
drop policy if exists "rubrica impostazioni: le leggono tutti" on public.rubrica_impostazioni;
create policy "rubrica impostazioni: le leggono tutti" on public.rubrica_impostazioni for select to authenticated using (true);
drop policy if exists "rubrica impostazioni: le cambia l'admin" on public.rubrica_impostazioni;
create policy "rubrica impostazioni: le cambia l'admin" on public.rubrica_impostazioni
  for update to authenticated using (public.mio_ruolo() = 'admin') with check (public.mio_ruolo() = 'admin');
revoke all on public.rubrica_impostazioni from public, anon;
grant select, update on public.rubrica_impostazioni to authenticated;

-- 4) Liberatoria per nome, foto e testi (un clic del collaboratore)
create table if not exists public.rubrica_liberatorie (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  accettata_il timestamptz not null default now()
);
alter table public.rubrica_liberatorie enable row level security;
drop policy if exists "liberatoria: vedo la mia, il manager il suo team, l'admin tutte" on public.rubrica_liberatorie;
create policy "liberatoria: vedo la mia, il manager il suo team, l'admin tutte" on public.rubrica_liberatorie
  for select to authenticated using (public.vedo_produttivita(user_id));
drop policy if exists "liberatoria: la accetto io" on public.rubrica_liberatorie;
create policy "liberatoria: la accetto io" on public.rubrica_liberatorie
  for insert to authenticated with check (user_id = auth.uid());
revoke all on public.rubrica_liberatorie from public, anon;
grant select, insert on public.rubrica_liberatorie to authenticated;

-- 5) Proclamazioni (una per mese)
create table if not exists public.rubrica_proclamazioni (
  mese date primary key check (extract(day from mese) = 1),
  vincitore uuid references public.profiles(id),
  punteggio numeric,
  classifica jsonb not null default '[]'::jsonb,
  proclamato_il timestamptz not null default now(),
  email_inviata_il timestamptz,
  email_esito text,
  annullata_il timestamptz,
  annullata_da uuid references public.profiles(id),
  annullata_motivo text not null default ''
);
alter table public.rubrica_proclamazioni enable row level security;
drop policy if exists "proclamazioni: le vedono tutti" on public.rubrica_proclamazioni;
create policy "proclamazioni: le vedono tutti" on public.rubrica_proclamazioni for select to authenticated using (true);
drop policy if exists "proclamazioni: le annulla l'admin" on public.rubrica_proclamazioni;
create policy "proclamazioni: le annulla l'admin" on public.rubrica_proclamazioni
  for update to authenticated using (public.mio_ruolo() = 'admin') with check (public.mio_ruolo() = 'admin');
-- La classifica completa la vedono solo admin e manager (art. 10): dalla tabella i collaboratori leggono solo il
-- vincitore; la classifica si legge con rubrica_classifica(), che filtra per visibilità (manager: il suo team).
revoke all on public.rubrica_proclamazioni from public, anon, authenticated;
grant select (mese, vincitore, punteggio, proclamato_il, email_inviata_il, annullata_il, annullata_motivo)
  on public.rubrica_proclamazioni to authenticated;
grant update (annullata_il, annullata_da, annullata_motivo) on public.rubrica_proclamazioni to authenticated;

-- Giorni lun-ven tra due date
create or replace function public.rubrica_feriali(p_dal date, p_al date) returns setof date
language sql immutable as $$
  select d::date from generate_series(p_dal, p_al, interval '1 day') d where extract(isodow from d) between 1 and 5
$$;

-- 6) Punteggio del mese per le persone che chi chiama può vedere (sé stesso; il manager il suo team; l'admin tutti)
create or replace function public.rubrica_classifica(p_mese date)
returns table (
  user_id uuid, nome text, team text, ruolo_rubrica text,
  giorni_feriali int, giorni_operativi int, blocchi int, assenze_riunioni int, liberatoria boolean,
  crm_pct numeric, giornata_pct numeric, contatti int, contatti_media numeric,
  ruolo_dati jsonb,
  p_crm numeric, p_giornata numeric, p_contatti numeric, p_ruolo numeric, p_rating numeric, rating numeric,
  punti_a numeric, totale numeric, ammesso boolean, motivi text[], posizione int)
language plpgsql stable security definer set search_path = public as $$
declare
  imp public.rubrica_impostazioni;
  v_dal date := date_trunc('month', p_mese)::date;
  v_fine date := (date_trunc('month', p_mese) + interval '1 month - 1 day')::date;
  v_oggi date := (now() at time zone 'Europe/Rome')::date;
  v_al date;
  feriali_mese int;
  vendilo_attivo boolean;
begin
  select * into imp from public.rubrica_impostazioni where id = 1;
  v_al := least(v_fine, v_oggi);
  if v_al < v_dal then v_al := v_dal; end if;
  select count(*) into feriali_mese from public.rubrica_feriali(v_dal, v_fine);
  select exists (select 1 from public.vendilo_attivita_giorno v where v.data between v_dal and v_al) into vendilo_attivo;

  return query
  with persone as (
    select p.id, p.nome, p.team,
      coalesce(imp.ruoli ->> p.id::text,
        case when p.livello = 'buyer' or 'buyer' = any(p.ruoli_extra) then 'buyer'
             when 'credito' = any(p.ruoli_extra) and not ('listing' = any(p.ruoli_extra)) then 'credito'
             else 'listing' end) as ruolo_r
    from public.profiles p
    where p.attivo and p.ruolo = 'agente' and public.vedo_produttivita(p.id)
  ),
  feriali as (select d from public.rubrica_feriali(v_dal, v_al) d),
  assenze as (
    select gp.user_id as uid, gp.data from public.giornata_presenze gp
    where gp.assenza is not null and gp.data between v_dal and v_al
  ),
  operativi as (
    select pe.id as uid, f.d from persone pe cross join feriali f
    where not exists (select 1 from assenze a where a.uid = pe.id and a.data = f.d)
  ),
  n_oper as (select o.uid, count(*)::int as n from operativi o group by o.uid),
  diario as (
    select g.user_id as uid,
      count(*) filter (where o.d is not null)::int as giorni_diario,
      coalesce(sum(g.contatti) filter (where o.d is not null), 0)::int as contatti,
      coalesce(sum(g.appuntamenti) filter (where o.d is not null), 0)::int as appuntamenti,
      coalesce(sum(g.richieste_lavorate) filter (where o.d is not null), 0)::int as richieste,
      coalesce(sum(g.consulenze) filter (where o.d is not null), 0)::int as consulenze
    from public.produttivita_giorno g
    left join operativi o on o.uid = g.user_id and o.d = g.data
    where g.data between v_dal and v_al group by g.user_id
  ),
  compiti as (
    select c.user_id as uid, count(*)::int as tot,
      count(*) filter (where c.fatto_il is not null and (c.fatto_il at time zone 'Europe/Rome')::date <= c.scadenza)::int as fatti
    from public.compiti_assegnati c
    where not coalesce(c.annullato, false) and c.scadenza between v_dal and v_al and c.scadenza <= v_oggi
    group by c.user_id
  ),
  blocchi as (
    select gp.user_id as uid, count(*)::int as n from public.giornata_presenze gp
    where gp.sblocco_il is not null and gp.data between v_dal and v_al group by gp.user_id
  ),
  riunioni as (
    select pr.user_id as uid, count(*)::int as n
    from public.presenze pr join public.presenze_eventi e on e.id = pr.evento_id
    where e.tipo in ('settimanale', 'one_to_one') and pr.stato = 'assente' and e.data between v_dal and v_al
    group by pr.user_id
  ),
  crm as (
    select o.uid, count(*) filter (where v.attivita > 0)::int as giorni
    from operativi o left join public.vendilo_attivita_giorno v on v.user_id = o.uid and v.data = o.d
    group by o.uid
  ),
  rat as (select r.user_id as uid, r.rating from public.rating_agenti(v_dal, v_al) r),
  base as (
    select pe.id, pe.nome, pe.team, pe.ruolo_r,
      (select count(*)::int from feriali) as fer,
      coalesce(no.n, 0) as oper,
      coalesce(b.n, 0) as blocchi,
      coalesce(ri.n, 0) as ass_riunioni,
      exists (select 1 from public.rubrica_liberatorie l where l.user_id = pe.id) as lib,
      case when vendilo_attivo and coalesce(no.n, 0) > 0 then round(100.0 * coalesce(cr.giorni, 0) / no.n, 1) end as crm_pct,
      case when coalesce(no.n, 0) = 0 then null
           when coalesce(co.tot, 0) = 0 then round(100.0 * least(coalesce(di.giorni_diario, 0), no.n) / no.n, 1)
           else round(50.0 * least(coalesce(di.giorni_diario, 0), no.n) / no.n + 50.0 * co.fatti / co.tot, 1) end as giornata_pct,
      coalesce(di.contatti, 0) as contatti,
      coalesce(di.appuntamenti, 0) as appuntamenti,
      coalesce(di.richieste, 0) as richieste,
      coalesce(di.consulenze, 0) as consulenze,
      ra.rating
    from persone pe
    left join n_oper no on no.uid = pe.id
    left join diario di on di.uid = pe.id
    left join compiti co on co.uid = pe.id
    left join blocchi b on b.uid = pe.id
    left join riunioni ri on ri.uid = pe.id
    left join crm cr on cr.uid = pe.id
    left join rat ra on ra.uid = pe.id
  ),
  obiettivi as (
    select b.*,
      (imp.obiettivi ->> 'contatti_giorno')::numeric * b.oper as ob_contatti,
      case when feriali_mese > 0 then (imp.obiettivi ->> 'acquisizioni_mese')::numeric * b.oper / feriali_mese else 0 end as ob_acq,
      (imp.obiettivi ->> 'richieste_giorno')::numeric * b.oper as ob_rich,
      (imp.obiettivi ->> 'appuntamenti_buyer_settimana')::numeric / 5 * b.oper as ob_app_buyer,
      (imp.obiettivi ->> 'consulenze_settimana')::numeric / 5 * b.oper as ob_cons
    from base b
  ),
  punti as (
    select o.*,
      case when o.crm_pct is not null then round((imp.pesi ->> 'crm')::numeric * least(1, o.crm_pct / 100), 1) end as pc,
      case when o.giornata_pct is not null then round((imp.pesi ->> 'giornata')::numeric * least(1, o.giornata_pct / 100), 1) end as pg,
      case when o.ob_contatti > 0 then round((imp.pesi ->> 'contatti')::numeric * least(1, o.contatti / o.ob_contatti), 1) end as pk,
      case when o.oper = 0 then null
           when o.ruolo_r = 'buyer' then round((imp.pesi ->> 'ruolo')::numeric * (0.6 * least(1, o.richieste / nullif(o.ob_rich, 0)) + 0.4 * least(1, o.appuntamenti / nullif(o.ob_app_buyer, 0))), 1)
           when o.ruolo_r = 'credito' then round((imp.pesi ->> 'ruolo')::numeric * least(1, o.consulenze / nullif(o.ob_cons, 0)), 1)
           else round((imp.pesi ->> 'ruolo')::numeric * least(1, o.appuntamenti / nullif(o.ob_acq, 0)), 1) end as pr,
      case when o.rating is not null then round((imp.pesi ->> 'rating')::numeric * o.rating / 100, 1) end as pt
    from obiettivi o
  ),
  totali as (
    select p.*,
      (case when p.pc is not null then (imp.pesi ->> 'crm')::numeric else 0 end
       + case when p.pg is not null then (imp.pesi ->> 'giornata')::numeric else 0 end
       + case when p.pk is not null then (imp.pesi ->> 'contatti')::numeric else 0 end
       + case when p.pr is not null then (imp.pesi ->> 'ruolo')::numeric else 0 end
       + case when p.pt is not null then (imp.pesi ->> 'rating')::numeric else 0 end) as pesi_attivi,
      (coalesce(p.pc, 0) + coalesce(p.pg, 0) + coalesce(p.pk, 0) + coalesce(p.pr, 0) + coalesce(p.pt, 0)) as somma,
      array_remove(array[
        case when p.fer > 0 and p.oper < imp.presenza_minima * p.fer then 'Operativo meno dell''80% dei giorni lavorativi' end,
        case when p.blocchi > imp.blocchi_massimi then 'Più di ' || imp.blocchi_massimi || ' giorni di blocco piattaforma' end,
        case when p.ass_riunioni > 0 then 'Assenza non giustificata a riunione del lunedì o One to One' end,
        case when not p.lib then 'Liberatoria non ancora accettata' end
      ], null) as motivi
    from punti p
  )
  select t.id, t.nome, t.team, t.ruolo_r, t.fer, t.oper, t.blocchi, t.ass_riunioni, t.lib,
    t.crm_pct, t.giornata_pct, t.contatti,
    case when t.oper > 0 then round(t.contatti::numeric / t.oper, 1) end,
    jsonb_build_object(
      'appuntamenti', t.appuntamenti, 'richieste', t.richieste, 'consulenze', t.consulenze,
      'ob_acquisizioni', round(t.ob_acq, 1), 'ob_richieste', round(t.ob_rich), 'ob_appuntamenti_buyer', round(t.ob_app_buyer, 1),
      'ob_consulenze', round(t.ob_cons, 1), 'ob_contatti', round(t.ob_contatti), 'vendilo_attivo', vendilo_attivo,
      'dal', v_dal, 'al', v_al),
    t.pc, t.pg, t.pk, t.pr, t.pt, t.rating,
    round(coalesce(t.pc, 0) + coalesce(t.pg, 0) + coalesce(t.pk, 0), 1),
    case when t.pesi_attivi > 0 then round(100 * t.somma / t.pesi_attivi, 1) else 0 end,
    cardinality(t.motivi) = 0,
    t.motivi,
    (rank() over (order by (cardinality(t.motivi) = 0) desc,
       case when t.pesi_attivi > 0 then round(100 * t.somma / t.pesi_attivi, 1) else 0 end desc,
       (coalesce(t.pc, 0) + coalesce(t.pg, 0) + coalesce(t.pk, 0)) desc,
       t.contatti desc, t.rating desc nulls last))::int
  from totali t
  order by 25, 2;
end $$;
revoke execute on function public.rubrica_classifica(date) from public, anon;
grant execute on function public.rubrica_classifica(date) to authenticated, service_role;

-- Classifica calcolata "come" un utente (es. lo Store Manager): solo service role, per la prova della proclamazione.
create or replace function public.rubrica_classifica_come(p_mese date, p_utente uuid)
returns setof jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_utente, 'role', 'authenticated')::text, true);
  return query select to_jsonb(c) from public.rubrica_classifica(p_mese) c order by c.posizione, c.nome;
  perform set_config('request.jwt.claims', '', true);
end $$;
revoke execute on function public.rubrica_classifica_come(date, uuid) from public, anon, authenticated;
grant execute on function public.rubrica_classifica_come(date, uuid) to service_role;

-- 7) Proclamazione del mese (solo service role, dalla funzione rubrica-proclamazione).
-- Calcola la classifica con la visibilità dello Store Manager, esclude il vincitore del mese precedente
-- (art. 10: non due mesi consecutivi) e salva la proclamazione. Rieseguirla per lo stesso mese non cambia nulla.
create or replace function public.rubrica_proclama(p_mese date)
returns public.rubrica_proclamazioni
language plpgsql volatile security definer set search_path = public as $$
declare
  m date := date_trunc('month', p_mese)::date;
  sm uuid;
  prec uuid;
  riga public.rubrica_proclamazioni;
  cl jsonb;
  vinc record;
begin
  select * into riga from public.rubrica_proclamazioni where mese = m;
  if found then return riga; end if;
  select id into sm from public.profiles where livello = 'store_manager' and attivo limit 1;
  if sm is null then raise exception 'Store Manager non trovato'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', sm, 'role', 'authenticated')::text, true);
  select vincitore into prec from public.rubrica_proclamazioni
    where mese = (m - interval '1 month')::date and annullata_il is null;
  select coalesce(jsonb_agg(to_jsonb(c) order by c.posizione, c.nome), '[]'::jsonb) into cl
    from public.rubrica_classifica(m) c;
  select c.user_id, c.totale into vinc from public.rubrica_classifica(m) c
    where c.ammesso and c.user_id is distinct from prec
    order by c.posizione limit 1;
  insert into public.rubrica_proclamazioni (mese, vincitore, punteggio, classifica)
    values (m, vinc.user_id, vinc.totale, cl) returning * into riga;
  perform set_config('request.jwt.claims', '', true);
  return riga;
end $$;
revoke execute on function public.rubrica_proclama(date) from public, anon, authenticated;
grant execute on function public.rubrica_proclama(date) to service_role;

-- 8) Cron: il 1° del mese alle 9 di Roma (7 e 8 UTC per ora legale/solare: la funzione parte solo alle 9 di Roma)
select cron.unschedule('rubrica-hub24-proclamazione') where exists (select 1 from cron.job where jobname = 'rubrica-hub24-proclamazione');
select cron.schedule('rubrica-hub24-proclamazione', '0 7,8 1 * *', $$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/rubrica-proclamazione',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"proclama"}'::jsonb,
    timeout_milliseconds := 120000)
$$);
