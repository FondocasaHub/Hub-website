-- Customer Care — Sondaggi ai clienti e archivio delle risposte (richiesta di Nicola del 28/12/2026).
-- NON ANCORA ESEGUITO. Da eseguire dopo area-agenti-schema.sql e area-agenti-produttivita.sql (mio_ruolo, mio_team, sono_admin),
-- solo con l'ok di Nicola e dopo la conferma dell'avvocato su informativa e conservazione.
--
-- Chi vede le risposte: Store Manager tutte; Team Manager quelle del suo team, mai quelle su di sé; gli agenti nessuna.
-- Il cliente entra con un link personale: /sondaggio#<codice>. Nel database c'è solo l'impronta del codice.
-- Nessun telefono, email o cognome del cliente: solo il nome per il saluto e il numero del contatto in Vendilo.

create table public.sondaggi (
  id bigint generated always as identity primary key,
  impronta text not null unique,                 -- sha256 del codice nel link
  chiave text not null unique check (length(chiave) between 3 and 80), -- es. A2:1234:5678, contro i doppi invii (customer-care.mjs)
  momento text not null check (momento in ('G1','A1','A2','A3','M1','M2','P1','P2','P3','F1','R1')),
  ruolo text check (ruolo in ('acquirente','venditore')),              -- serve a R1
  user_id uuid references public.profiles(id) on delete set null,      -- consulente; vuoto = solo Store Manager
  contatto_vendilo bigint not null,
  nome text not null default '' check (length(nome) <= 40),
  forma text not null default 'lei' check (forma in ('tu','lei')),
  creato_il timestamptz not null default now(),
  scade_il timestamptz not null default now() + interval '30 days',
  risposto_il timestamptz,
  risposte jsonb,
  motivi text[] not null default '{}',           -- perché va richiamato; vuoto = nessun problema
  gestito_il timestamptz,
  gestito_da uuid references public.profiles(id) on delete set null,
  esito text check (length(esito) <= 500)
);
create index sondaggi_utente on public.sondaggi (user_id, risposto_il desc);
create index sondaggi_contatto on public.sondaggi (contatto_vendilo, creato_il desc);
alter table public.sondaggi enable row level security;
revoke all on public.sondaggi from public, anon, authenticated;

create or replace function public.vedo_sondaggio(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.sono_admin() or coalesce(public.mio_ruolo() = 'manager' and uid <> auth.uid() and exists (
    select 1 from public.profiles p where p.id = uid and p.team is not null and p.team = public.mio_team()), false)
$$;
revoke execute on function public.vedo_sondaggio(uuid) from public, anon;
grant execute on function public.vedo_sondaggio(uuid) to authenticated;

create policy "sondaggi: Store Manager tutti, Team Manager il suo team ma non i propri" on public.sondaggi
  for select to authenticated using (public.vedo_sondaggio(user_id));
grant select (id, momento, ruolo, user_id, contatto_vendilo, nome, creato_il, scade_il, risposto_il, risposte, motivi, gestito_il, gestito_da, esito)
  on public.sondaggi to authenticated;

-- Regole delle risposte: devono restare uguali a src/sondaggio/domande.js.
create or replace function public.sondaggi_domande(p_momento text, p_ruolo text)
returns table (campo text, tipo text, valori text[], obbligatoria boolean)
language sql immutable set search_path = public as $$
  with d(momenti, campo, tipo, valori, obbligatoria) as (values
    ('A1 A2 A3 M1 M2 P1 P2 P3', 'consulente', 'voto', null::text[], true),
    ('A1 A2 A3 M1 M2 P1 P2 P3', 'puntualita', 'voto', null, true),
    ('A1 A2 A3 M1 M2 P1 P2 P3', 'informazioni', 'scelta', array['si','in_parte','no'], true),
    ('A1 A2 A3 M1 M2 P1 P2 P3', 'mancava', 'testo', null, false),
    ('A2 P1', 'immagine', 'voto', null, true),
    ('G1', 'tempi', 'scelta', array['si','in_parte','no'], true),
    ('G1', 'utile', 'scelta', array['si','in_parte','no'], true),
    ('G1', 'bisogno', 'scelta', array['comprare','vendere','mutuo','affittare','niente'], true),
    ('A1', 'proposte', 'scelta', array['si','in_parte','no','non_ricevute'], true),
    ('A1', 'cambio', 'scelta', array['zona','prezzo','dimensioni','tempi','niente'], true),
    ('A2', 'annuncio', 'scelta', array['si','in_parte','no'], true),
    ('A2', 'interesse', 'scelta', array['si','ci_penso','no'], true),
    ('A3', 'chiarezza', 'scelta', array['si','in_parte','no'], true),
    ('M1', 'soluzioni', 'scelta', array['si','in_parte','no'], true),
    ('M1', 'passi', 'scelta', array['si','in_parte','no'], true),
    ('M2 P2 P3', 'aggiornamenti', 'scelta', array['si','in_parte','no'], true),
    ('P1', 'stima', 'scelta', array['si','in_parte','no'], true),
    ('P1', 'piano', 'scelta', array['si','in_parte','no'], true),
    ('P2', 'rivedere', 'scelta', array['si','no'], true),
    ('F1', 'percorso', 'voto', null, true),
    ('F1', 'migliorare', 'scelta', array['ricerca_vendita','trattativa','mutuo','documenti','dopo_rogito','nessuno'], true),
    ('F1', 'sospeso', 'scelta', array['si','no'], true),
    ('R1', 'casa', 'voto', null, true),
    ('R1', 'progetto', 'scelta', array['piu_grande','piu_piccola','vendere','investire','affittare','ristrutturare','niente'], true),
    ('R1', 'rata', 'scelta', array['si','no'], true),
    ('R1', 'assicurazioni', 'scelta', array['si','no'], true),
    ('R1', 'segnalazione', 'scelta', array['si','no'], true),
    ('A1 A2 A3 M1 M2 P1 P2 P3 F1', 'consiglio', 'nps', null, true),
    ('A1 A2 A3 M1 M2 P1 P2 P3 F1', 'meglio', 'testo', null, false),
    ('A1 A2 A3 M1 M2 P1 P2 P3', 'richiamo', 'scelta', array['si','no'], false))
  select campo, tipo, valori, obbligatoria from d
  where p_momento = any (string_to_array(momenti, ' '))
    and not (campo = 'casa' and p_ruolo is not distinct from 'venditore')
$$;
revoke execute on function public.sondaggi_domande(text, text) from public, anon, authenticated;

-- Crea il sondaggio e restituisce il codice del link: si vede una volta sola. La usa solo l'invio automatico (service_role).
create or replace function public.sondaggio_crea(p_chiave text, p_momento text, p_contatto bigint, p_nome text, p_forma text,
  p_user uuid default null, p_ruolo text default null) returns text
language plpgsql security definer set search_path = public as $$
declare v_codice text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if p_momento not in ('G1','R1','F1') and p_user is null then raise exception 'Manca il consulente.'; end if;
  if p_momento <> 'R1' then
    perform pg_advisory_xact_lock(p_contatto);
    if exists (select 1 from public.sondaggi where contatto_vendilo = p_contatto and momento <> 'R1' and creato_il > now() - interval '30 days') then
      raise exception 'Sondaggio già mandato a questo contatto da meno di 30 giorni.';
    end if;
  end if;
  insert into public.sondaggi (impronta, chiave, momento, ruolo, user_id, contatto_vendilo, nome, forma)
  values (encode(sha256(v_codice::bytea), 'hex'), p_chiave, p_momento, p_ruolo, p_user, p_contatto, left(trim(coalesce(p_nome, '')), 40), coalesce(p_forma, 'lei'));
  return v_codice;
end $$;
revoke execute on function public.sondaggio_crea(text, text, bigint, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.sondaggio_crea(text, text, bigint, text, text, uuid, text) to service_role;

-- Pagina pubblica: solo chi ha il codice, e riceve il minimo per mostrare le domande.
create or replace function public.sondaggio_apri(p_codice text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when s.risposto_il is not null then jsonb_build_object('stato', 'risposto')
      when s.scade_il < now() then jsonb_build_object('stato', 'scaduto')
      else jsonb_build_object('stato', 'aperto', 'momento', s.momento, 'ruolo', s.ruolo, 'nome', s.nome, 'forma', s.forma, 'consulente', coalesce(p.nome, '')) end
    from public.sondaggi s left join public.profiles p on p.id = s.user_id
    where s.impronta = encode(sha256(convert_to(left(p_codice, 100), 'UTF8')), 'hex')), jsonb_build_object('stato', 'inesistente'))
$$;

create or replace function public.sondaggio_rispondi(p_codice text, p_risposte jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare s public.sondaggi; d record; v jsonb; t text; puliti jsonb := '{}'; perche text[] := '{}';
begin
  select * into s from public.sondaggi where impronta = encode(sha256(convert_to(left(p_codice, 100), 'UTF8')), 'hex') for update;
  if not found then return 'inesistente'; end if;
  if s.risposto_il is not null then return 'risposto'; end if;
  if s.scade_il < now() then return 'scaduto'; end if;
  if p_risposte is null or jsonb_typeof(p_risposte) <> 'object' then return 'non_valido'; end if;
  for d in select * from public.sondaggi_domande(s.momento, s.ruolo) loop
    v := p_risposte -> d.campo; t := trim(p_risposte ->> d.campo);
    if v is null or t is null or t = '' then
      if d.obbligatoria then return 'incompleto'; end if;
      continue;
    end if;
    if d.tipo = 'testo' then
      if jsonb_typeof(v) <> 'string' then return 'non_valido'; end if;
      puliti := puliti || jsonb_build_object(d.campo, left(t, 1000));
    elsif d.tipo = 'scelta' then
      if not t = any (d.valori) then return 'non_valido'; end if;
      puliti := puliti || jsonb_build_object(d.campo, t);
    else
      if t !~ '^\d{1,2}$' or t::int not between (case d.tipo when 'nps' then 0 else 1 end) and (case d.tipo when 'nps' then 10 else 5 end) then return 'non_valido'; end if;
      puliti := puliti || jsonb_build_object(d.campo, t::int);
      if (d.tipo = 'voto' and t::int <= 3) or (d.tipo = 'nps' and t::int <= 6) then perche := perche || d.campo; end if;
    end if;
    if (d.campo in ('informazioni','tempi','utile','proposte','annuncio','chiarezza','soluzioni','passi','aggiornamenti','stima','piano') and t in ('no','non_ricevute'))
       or (d.campo in ('richiamo','sospeso') and t = 'si') then perche := perche || d.campo; end if;
  end loop;
  update public.sondaggi set risposte = puliti, motivi = perche, risposto_il = now() where id = s.id;
  return 'ok';
end $$;
revoke execute on function public.sondaggio_apri(text), public.sondaggio_rispondi(text, jsonb) from public;
grant execute on function public.sondaggio_apri(text), public.sondaggio_rispondi(text, jsonb) to anon, authenticated;

-- Il responsabile segna com'è finita la telefonata.
create or replace function public.sondaggio_gestito(p_id bigint, p_esito text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if length(trim(coalesce(p_esito, ''))) < 3 then raise exception 'Scrivi com''è andata la telefonata.'; end if;
  update public.sondaggi set gestito_il = now(), gestito_da = auth.uid(), esito = left(trim(p_esito), 500)
  where id = p_id and motivi <> '{}' and gestito_il is null and public.vedo_sondaggio(user_id);
  if not found then raise exception 'Sondaggio non trovato o già chiuso.'; end if;
end $$;
revoke execute on function public.sondaggio_gestito(bigint, text) from public, anon;
grant execute on function public.sondaggio_gestito(bigint, text) to authenticated;

-- Conservazione: dopo 12 mesi (durata DA CONFERMARE con l'avvocato) restano solo voti e scelte, senza nome, contatto e testi.
-- Da programmare con pg_cron solo dopo la conferma.
create or replace function public.sondaggi_pulizia() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.sondaggi set nome = '', contatto_vendilo = 0, chiave = 'anonimo:' || id, esito = null, risposte = risposte - 'meglio' - 'mancava'
  where creato_il < now() - interval '12 months' and contatto_vendilo <> 0;
  get diagnostics n = row_count; return n;
end $$;
revoke execute on function public.sondaggi_pulizia() from public, anon, authenticated;
