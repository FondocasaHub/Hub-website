-- Customer Care — interruttore, registro degli invii e avviso per i voti bassi (28/12/2026, testi approvati da Nicola).
-- ESEGUITO il 28/12/2026 (interruttore spento). Richiede area-agenti-sondaggi.sql.
-- Nasce SPENTO: finché attivo = false non si crea nessun link e non parte nessun messaggio.
--   Accendere: update public.customer_care_stato set attivo = true;   Spegnere: set attivo = false.
-- Le email ai clienti le manda lo scenario Make; qui si decide se una email può partire, una volta sola.
-- Nel registro non ci sono email, telefoni o cognomi.

create table public.customer_care_stato (
  id boolean primary key default true check (id),
  attivo boolean not null default false,
  dal date not null default '2027-01-02',        -- nessun invio prima di questa data, anche da acceso
  aggiornato_il timestamptz not null default now()
);
insert into public.customer_care_stato default values;

create table public.customer_care_invii (
  id bigint generated always as identity primary key,
  chiave text not null unique check (length(chiave) between 3 and 80), -- la stessa di customer-care.mjs
  momento text not null check (momento in ('G1','A1','A2','A3','M1','M2','P1','P2','P3','F1','R1','R2','R3','R4')),
  contatto_vendilo bigint not null,
  sondaggio_id bigint references public.sondaggi(id) on delete set null,
  codice text,                                   -- serve solo al promemoria, poi si cancella
  stato text not null default 'prenotato' check (stato in ('prenotato','inviato','errore')),
  creato_il timestamptz not null default now(),
  promemoria_il timestamptz
);
create index customer_care_invii_contatto on public.customer_care_invii (contatto_vendilo, creato_il desc);
alter table public.customer_care_stato enable row level security;
alter table public.customer_care_invii enable row level security;
revoke all on public.customer_care_stato, public.customer_care_invii from public, anon, authenticated;

-- Le risposte arrivate prima di questo script non generano avvisi.
alter table public.sondaggi add column avvisato_il timestamptz;
update public.sondaggi set avvisato_il = now() where risposto_il is not null;

create or replace function public.customer_care_blocco(p_contatto bigint) returns text
language sql stable security definer set search_path = public as $$
  select case
    when not coalesce((select attivo from public.customer_care_stato), false) then 'spento'
    when (now() at time zone 'Europe/Rome')::date < (select dal from public.customer_care_stato) then 'non ancora partito'
    when exists (select 1 from public.sondaggi where contatto_vendilo = p_contatto and motivi <> '{}' and gestito_il is null) then 'problema aperto'
    when exists (select 1 from public.customer_care_invii where contatto_vendilo = p_contatto
      and (greatest(creato_il, promemoria_il) at time zone 'Europe/Rome')::date = (now() at time zone 'Europe/Rome')::date) then 'ha già un messaggio oggi'
  end
$$;

-- Prenota un invio. Risponde {ok:true, invio, link} oppure {ok:false, motivo}. Prima si prenota, poi si manda.
create or replace function public.customer_care_prenota(p_chiave text, p_momento text, p_contatto bigint, p_nome text, p_forma text,
  p_user uuid default null, p_ruolo text default null, p_consenso boolean default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_motivo text; v_codice text; v_sondaggio bigint; v_id bigint;
begin
  perform pg_advisory_xact_lock(p_contatto);
  if exists (select 1 from public.customer_care_invii where chiave = p_chiave) then return jsonb_build_object('ok', false, 'motivo', 'già mandato'); end if;
  v_motivo := public.customer_care_blocco(p_contatto);
  if v_motivo is null and p_momento like 'R%' and p_consenso is not true then v_motivo := 'consenso marketing non verificato'; end if;
  if v_motivo is null and p_momento not in ('R1','R2','R3','R4') and exists (select 1 from public.sondaggi
    where contatto_vendilo = p_contatto and momento <> 'R1' and creato_il > now() - interval '30 days') then v_motivo := 'sondaggio ricevuto da meno di 30 giorni'; end if;
  if v_motivo is not null then return jsonb_build_object('ok', false, 'motivo', v_motivo); end if;
  if p_momento not in ('R2','R3','R4') then
    v_codice := public.sondaggio_crea(p_chiave, p_momento, p_contatto, p_nome, p_forma, p_user, p_ruolo);
    select id into v_sondaggio from public.sondaggi where chiave = p_chiave;
  end if;
  insert into public.customer_care_invii (chiave, momento, contatto_vendilo, sondaggio_id, codice)
  values (p_chiave, p_momento, p_contatto, v_sondaggio, v_codice) returning id into v_id;
  return jsonb_build_object('ok', true, 'invio', v_id, 'link', 'https://www.fondocasahub.com/sondaggio#' || v_codice);
end $$;

-- Dopo lo scenario Make: com'è andata. Un errore non si ritenta da solo: lo guarda Nicola.
create or replace function public.customer_care_esito(p_invio bigint, p_ok boolean) returns void
language sql security definer set search_path = public as $$
  update public.customer_care_invii set stato = case when p_ok then 'inviato' else 'errore' end, codice = case when p_ok then codice end
  where id = p_invio and stato = 'prenotato'
$$;

-- Un solo promemoria, da 4 a 7 giorni dopo, a chi non ha risposto. Chi compare qui è già segnato come avvisato.
create or replace function public.customer_care_promemoria() returns table (invio bigint, chiave text, momento text, contatto bigint, nome text, forma text, consulente text, link text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare r record;
begin
  for r in select i.id, i.chiave, i.momento, i.contatto_vendilo, i.codice, s.nome, s.forma, p.nome as cons
    from public.customer_care_invii i join public.sondaggi s on s.id = i.sondaggio_id left join public.profiles p on p.id = s.user_id
    where i.stato = 'inviato' and i.promemoria_il is null and i.codice is not null and s.risposto_il is null and s.scade_il > now()
      and (now() at time zone 'Europe/Rome')::date - (i.creato_il at time zone 'Europe/Rome')::date between 4 and 7
    order by i.id for update of i
  loop
    continue when public.customer_care_blocco(r.contatto_vendilo) is not null;
    update public.customer_care_invii set promemoria_il = now(), codice = null where id = r.id;
    invio := r.id; chiave := r.chiave; momento := r.momento; contatto := r.contatto_vendilo; nome := r.nome; forma := r.forma;
    consulente := r.cons; link := 'https://www.fondocasahub.com/sondaggio#' || r.codice;
    return next;
  end loop;
  update public.customer_care_invii i set codice = null where i.codice is not null and i.creato_il < now() - interval '8 days';
end $$;

-- Risposte da segnalare a un responsabile. Stessa regola di vedo_sondaggio: il Team Manager del consulente, mai per un
-- giudizio su di sé; senza un altro responsabile resta allo Store Manager, che è sempre in elenco.
create or replace function public.customer_care_avvisi() returns table (id bigint, momento text, nome text, consulente text, richiamare boolean, team_manager text, store_manager text)
language sql security definer set search_path = public as $$
  select s.id, s.momento, s.nome, coalesce(c.nome, ''), s.motivi <> '{}',
    (select m.email from public.profiles m where m.attivo and m.ruolo = 'manager' and m.team = c.team and m.id <> c.id and m.email ilike '%@fondocasa.it' order by m.nome limit 1),
    (select m.email from public.profiles m where m.attivo and m.ruolo = 'admin' order by m.nome limit 1)
  from public.sondaggi s left join public.profiles c on c.id = s.user_id
  where s.risposto_il is not null and s.avvisato_il is null and s.gestito_il is null and (s.motivi <> '{}'
    or s.risposte ->> 'bisogno' in ('comprare','vendere','mutuo','affittare') or s.risposte ->> 'interesse' = 'si' or s.risposte ->> 'rivedere' = 'si'
    or s.risposte ->> 'rata' = 'si' or s.risposte ->> 'assicurazioni' = 'si' or s.risposte ->> 'segnalazione' = 'si' or s.risposte ->> 'progetto' <> 'niente')
  order by s.risposto_il limit 50
$$;

revoke execute on function public.customer_care_blocco(bigint), public.customer_care_prenota(text, text, bigint, text, text, uuid, text, boolean),
  public.customer_care_esito(bigint, boolean), public.customer_care_promemoria(), public.customer_care_avvisi() from public, anon, authenticated;
grant execute on function public.customer_care_prenota(text, text, bigint, text, text, uuid, text, boolean),
  public.customer_care_esito(bigint, boolean), public.customer_care_promemoria(), public.customer_care_avvisi() to service_role;

-- Avviso ai responsabili: ogni 15 minuti. ESEGUITO il 28/12/2026, dopo aver pubblicato la funzione notifica-sondaggio.
-- select cron.schedule('notifica-sondaggio-15m', '*/15 * * * *', $cron$
--   select net.http_post(
--     url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/notifica-sondaggio',
--     headers := '{"Content-Type":"application/json"}'::jsonb,
--     body := '{"azione":"controlla"}'::jsonb,
--     timeout_milliseconds := 60000)
-- $cron$);
