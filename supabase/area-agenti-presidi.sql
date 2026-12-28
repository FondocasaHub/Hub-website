-- Area Agenti — Presidi dello store (chiesti da Nicola il 28/12/2026): una persona al giorno, dal lunedì al sabato,
-- un sabato a testa nel trimestre, con scambio dei turni tra colleghi. Federica Margarido è esclusa dai presidi.
-- Regole dello scambio: si chiede almeno 48 ore prima, il collega deve accettare, il sabato si scambia solo con un sabato.
-- Si scrive solo dalle funzioni qui sotto (nessuna policy di scrittura). Email: Edge Function "notifica-presidio".

create table if not exists public.presidi (
  giorno date primary key,
  user_id uuid not null references public.profiles(id),
  originale_id uuid not null references public.profiles(id),
  aggiornato_il timestamptz not null default now()
);
create table if not exists public.presidi_scambi (
  id bigint generated always as identity primary key,
  da_id uuid not null references public.profiles(id) on delete cascade,
  a_id uuid not null references public.profiles(id) on delete cascade,
  giorno_da date not null references public.presidi(giorno) on delete cascade,
  giorno_a date not null references public.presidi(giorno) on delete cascade,
  nota text check (char_length(nota) <= 300),
  stato text not null default 'in attesa' check (stato in ('in attesa', 'accettato', 'rifiutato', 'annullato')),
  creato_il timestamptz not null default now(),
  risposto_il timestamptz,
  email_richiesta_il timestamptz,
  email_esito_il timestamptz
);
create index if not exists presidi_user on public.presidi (user_id);
create index if not exists presidi_scambi_da on public.presidi_scambi (da_id);
create index if not exists presidi_scambi_a on public.presidi_scambi (a_id);
create unique index if not exists presidi_scambi_unico on public.presidi_scambi (giorno_da, giorno_a) where stato = 'in attesa';

alter table public.presidi enable row level security;
alter table public.presidi_scambi enable row level security;
revoke all on public.presidi, public.presidi_scambi from anon, authenticated;

-- Inizio del turno (ora di Roma): 9:00, il sabato 9:30.
create or replace function public.presidio_inizio(g date) returns timestamptz
language sql stable set search_path = public as $$
  select (g + case when extract(isodow from g) = 6 then time '09:30' else time '09:00' end) at time zone 'Europe/Rome'
$$;

create or replace function public.presidi_elenco() returns table(giorno date, user_id uuid, nome text, originale text)
language sql stable security definer set search_path = public as $$
  select x.giorno, x.user_id, p.nome, case when x.originale_id <> x.user_id then o.nome end
  from public.presidi x join public.profiles p on p.id = x.user_id join public.profiles o on o.id = x.originale_id
  where public.mio_ruolo() is not null order by x.giorno
$$;

-- Ognuno vede i propri scambi, il Team Manager quelli del suo team, lo Store Manager tutti.
create or replace function public.presidi_scambi_elenco()
returns table(id bigint, da_id uuid, a_id uuid, da_nome text, a_nome text, giorno_da date, giorno_a date, nota text, stato text, creato_il timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, s.da_id, s.a_id, d.nome, a.nome, s.giorno_da, s.giorno_a, s.nota, s.stato, s.creato_il
  from public.presidi_scambi s join public.profiles d on d.id = s.da_id join public.profiles a on a.id = s.a_id
  where public.mio_ruolo() is not null and (auth.uid() in (s.da_id, s.a_id) or public.sono_admin()
    or (public.mio_ruolo() = 'manager' and public.mio_team() in (d.team, a.team)))
  order by s.creato_il desc limit 200
$$;

create or replace function public.presidio_proponi(p_mio date, p_suo date, p_nota text default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare altro uuid; nuovo bigint;
begin
  if public.mio_ruolo() is null then raise exception 'Accesso non attivo'; end if;
  if not exists (select 1 from public.presidi where giorno = p_mio and user_id = auth.uid()) then
    raise exception 'Questo turno non è più tuo: ricarica la pagina'; end if;
  select user_id into altro from public.presidi where giorno = p_suo;
  if altro is null or altro = auth.uid() then raise exception 'Scegli il turno di un collega'; end if;
  if (extract(isodow from p_mio) = 6) <> (extract(isodow from p_suo) = 6) then
    raise exception 'Il sabato si scambia solo con un altro sabato'; end if;
  if least(public.presidio_inizio(p_mio), public.presidio_inizio(p_suo)) < now() + interval '48 hours' then
    raise exception 'Lo scambio va chiesto almeno 48 ore prima del turno'; end if;
  if exists (select 1 from public.presidi_scambi where stato = 'in attesa'
             and ((giorno_da = p_mio and giorno_a = p_suo) or (giorno_da = p_suo and giorno_a = p_mio))) then
    raise exception 'C''è già una richiesta in attesa per questi due turni'; end if;
  insert into public.presidi_scambi (da_id, a_id, giorno_da, giorno_a, nota)
  values (auth.uid(), altro, p_mio, p_suo, nullif(left(trim(p_nota), 300), '')) returning id into nuovo;
  return nuovo;
end $$;

-- Interna: inverte due turni e annulla le altre richieste in attesa sugli stessi giorni.
create or replace function public.presidio_inverti(g1 date, g2 date, p_tranne bigint default null) returns void
language plpgsql security definer set search_path = public as $$
declare u1 uuid; u2 uuid;
begin
  perform 1 from public.presidi where giorno in (g1, g2) order by giorno for update;
  select user_id into u1 from public.presidi where giorno = g1;
  select user_id into u2 from public.presidi where giorno = g2;
  if u1 is null or u2 is null or u1 = u2 then raise exception 'Scegli due turni di persone diverse'; end if;
  update public.presidi set user_id = case when giorno = g1 then u2 else u1 end, aggiornato_il = now() where giorno in (g1, g2);
  update public.presidi_scambi set stato = 'annullato', risposto_il = now()
  where stato = 'in attesa' and id is distinct from p_tranne and (giorno_da in (g1, g2) or giorno_a in (g1, g2));
end $$;

create or replace function public.presidio_rispondi(p_id bigint, p_accetta boolean) returns text
language plpgsql security definer set search_path = public as $$
declare s public.presidi_scambi;
begin
  if public.mio_ruolo() is null then raise exception 'Accesso non attivo'; end if;
  select * into s from public.presidi_scambi where id = p_id and a_id = auth.uid() for update;
  if s.id is null then raise exception 'Richiesta non trovata'; end if;
  if s.stato <> 'in attesa' then raise exception 'Questa richiesta è già chiusa: ricarica la pagina'; end if;
  if p_accetta then
    if least(public.presidio_inizio(s.giorno_da), public.presidio_inizio(s.giorno_a)) < now() then
      raise exception 'Uno dei due turni è già passato'; end if;
    perform 1 from public.presidi where giorno in (s.giorno_da, s.giorno_a) order by giorno for update;
    if not exists (select 1 from public.presidi where giorno = s.giorno_da and user_id = s.da_id)
       or not exists (select 1 from public.presidi where giorno = s.giorno_a and user_id = s.a_id) then
      raise exception 'I turni sono cambiati nel frattempo: serve una nuova richiesta'; end if;
    perform public.presidio_inverti(s.giorno_da, s.giorno_a, s.id);
  end if;
  update public.presidi_scambi set stato = case when p_accetta then 'accettato' else 'rifiutato' end, risposto_il = now() where id = p_id;
  return case when p_accetta then 'accettato' else 'rifiutato' end;
end $$;

create or replace function public.presidio_annulla(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.presidi_scambi set stato = 'annullato', risposto_il = now()
  where id = p_id and da_id = auth.uid() and stato = 'in attesa' and public.mio_ruolo() is not null;
  if not found then raise exception 'Questa richiesta è già chiusa: ricarica la pagina'; end if;
end $$;

-- Solo Store Manager: scambio diretto di due turni, senza richiesta.
create or replace function public.presidio_scambio_diretto(p_uno date, p_due date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.sono_admin() then raise exception 'Solo lo Store Manager può spostare i turni direttamente'; end if;
  if (extract(isodow from p_uno) = 6) <> (extract(isodow from p_due) = 6) then
    raise exception 'Il sabato si scambia solo con un altro sabato'; end if;
  perform public.presidio_inverti(p_uno, p_due);
end $$;

-- Per la funzione email: destinatari e testo, una volta sola per richiesta e una per esito.
-- Richiesta: al collega. Rifiuto: a chi ha chiesto. Accettato: a chi ha chiesto, ai Team Manager dei due team e, se è sabato, allo Store Manager.
create or replace function public.presidio_da_notificare(p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.presidi_scambi; d public.profiles; a public.profiles; dest text[];
begin
  if public.mio_ruolo() is null then return null; end if;
  select * into s from public.presidi_scambi where id = p_id and auth.uid() in (da_id, a_id) for update;
  if s.id is null or s.stato = 'annullato' then return null; end if;
  if (s.stato = 'in attesa' and s.email_richiesta_il is not null) or (s.stato <> 'in attesa' and s.email_esito_il is not null) then return null; end if;
  select * into d from public.profiles where id = s.da_id;
  select * into a from public.profiles where id = s.a_id;
  select array_agg(distinct p.email) into dest from public.profiles p where p.attivo and p.email like '%@%' and case s.stato
    when 'in attesa' then p.id = s.a_id
    when 'rifiutato' then p.id = s.da_id
    else p.id = s.da_id or (p.ruolo in ('manager', 'admin') and p.team in (d.team, a.team))
      or (p.ruolo = 'admin' and extract(isodow from s.giorno_da) = 6) end;
  if s.stato = 'in attesa' then update public.presidi_scambi set email_richiesta_il = now() where id = p_id;
  else update public.presidi_scambi set email_esito_il = now() where id = p_id; end if;
  return jsonb_build_object('stato', s.stato, 'da', d.nome, 'a', a.nome, 'giorno_da', s.giorno_da, 'giorno_a', s.giorno_a, 'nota', s.nota, 'destinatari', to_jsonb(dest));
end $$;

revoke execute on function public.presidio_inizio(date), public.presidi_elenco(), public.presidi_scambi_elenco(), public.presidio_proponi(date, date, text),
  public.presidio_inverti(date, date, bigint), public.presidio_rispondi(bigint, boolean), public.presidio_annulla(bigint),
  public.presidio_scambio_diretto(date, date), public.presidio_da_notificare(bigint) from public, anon, authenticated;
grant execute on function public.presidi_elenco(), public.presidi_scambi_elenco(), public.presidio_proponi(date, date, text),
  public.presidio_rispondi(bigint, boolean), public.presidio_annulla(bigint), public.presidio_scambio_diretto(date, date),
  public.presidio_da_notificare(bigint) to authenticated;

-- Turni gennaio-marzo 2027 approvati da Nicola il 28/12/2026.
insert into public.presidi (giorno, user_id, originale_id)
select t.g::date, p.id, p.id from (values
  ('2027-01-02','Sonia Cappiello'), ('2027-01-04','Antonio Ausiello'), ('2027-01-05','Annalisa Misuraca'), ('2027-01-07','Monica Lionetti'),
  ('2027-01-08','Paola Pasquariello'), ('2027-01-09','Alessandro Caiazzo'), ('2027-01-11','Vincenzo Di Pinto'), ('2027-01-12','Leonardo Rausa'),
  ('2027-01-13','Angela Spavone'), ('2027-01-14','Sonia Cappiello'), ('2027-01-15','Angela Chiocca'), ('2027-01-16','Monica Lionetti'),
  ('2027-01-18','Rita Grimaldi'), ('2027-01-19','Antonio Ausiello'), ('2027-01-20','Alessandro Caiazzo'), ('2027-01-21','Paola Pasquariello'),
  ('2027-01-22','Nicola Nigido'), ('2027-01-23','Annalisa Misuraca'), ('2027-01-25','Leonardo Rausa'), ('2027-01-26','Angela Chiocca'),
  ('2027-01-27','Vincenzo Esposito'), ('2027-01-28','Vincenzo Di Pinto'), ('2027-01-29','Rita Grimaldi'), ('2027-01-30','Angela Spavone'),
  ('2027-02-01','Monica Lionetti'), ('2027-02-02','Sonia Cappiello'), ('2027-02-03','Leonardo Rausa'), ('2027-02-04','Alessandro Caiazzo'),
  ('2027-02-05','Antonio Ausiello'), ('2027-02-06','Nicola Nigido'), ('2027-02-08','Annalisa Misuraca'), ('2027-02-09','Paola Pasquariello'),
  ('2027-02-10','Monica Lionetti'), ('2027-02-11','Rita Grimaldi'), ('2027-02-12','Vincenzo Di Pinto'), ('2027-02-13','Vincenzo Esposito'),
  ('2027-02-15','Angela Chiocca'), ('2027-02-16','Angela Spavone'), ('2027-02-17','Annalisa Misuraca'), ('2027-02-18','Antonio Ausiello'),
  ('2027-02-19','Alessandro Caiazzo'), ('2027-02-20','Paola Pasquariello'), ('2027-02-22','Sonia Cappiello'), ('2027-02-23','Leonardo Rausa'),
  ('2027-02-24','Rita Grimaldi'), ('2027-02-25','Nicola Nigido'), ('2027-02-26','Vincenzo Esposito'), ('2027-02-27','Vincenzo Di Pinto'),
  ('2027-03-01','Alessandro Caiazzo'), ('2027-03-02','Monica Lionetti'), ('2027-03-03','Paola Pasquariello'), ('2027-03-04','Angela Chiocca'),
  ('2027-03-05','Annalisa Misuraca'), ('2027-03-06','Antonio Ausiello'), ('2027-03-08','Angela Spavone'), ('2027-03-09','Vincenzo Di Pinto'),
  ('2027-03-10','Sonia Cappiello'), ('2027-03-11','Vincenzo Esposito'), ('2027-03-12','Leonardo Rausa'), ('2027-03-13','Rita Grimaldi'),
  ('2027-03-15','Alessandro Caiazzo'), ('2027-03-16','Nicola Nigido'), ('2027-03-17','Antonio Ausiello'), ('2027-03-18','Annalisa Misuraca'),
  ('2027-03-19','Monica Lionetti'), ('2027-03-20','Angela Chiocca'), ('2027-03-22','Paola Pasquariello'), ('2027-03-23','Vincenzo Esposito'),
  ('2027-03-24','Vincenzo Di Pinto'), ('2027-03-25','Angela Spavone'), ('2027-03-26','Sonia Cappiello'), ('2027-03-27','Leonardo Rausa'),
  ('2027-03-30','Rita Grimaldi'), ('2027-03-31','Nicola Nigido')
) as t(g, nome) join public.profiles p on p.nome = t.nome and p.attivo
on conflict (giorno) do nothing;
