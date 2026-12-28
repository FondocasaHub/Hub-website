-- Risposte sui social e lead per l'Area Agenti (richiesta di Nicola, 29/12/2026).
-- Nasce SPENTO: finché social_config.risposte_attive e lead_attivi sono false non risponde e non crea lead. Applicato il 29/12/2026.
-- Il lead segue la stessa strada dei moduli del sito: webhook Make → assegna_lead → email all'agente.
create table if not exists public.social_config (
  id boolean primary key default true check (id),
  risposte_attive boolean not null default false,
  lead_attivi boolean not null default false,
  dal timestamptz,                       -- si risponde solo a ciò che arriva dopo questo momento
  massimo_giorno int not null default 40
);
insert into public.social_config(id) values (true) on conflict do nothing;

-- Un rigo per ogni commento o messaggio trattato. Nessun testo e nessun nome della persona.
create table if not exists public.social_risposte (
  chiave text primary key,               -- es. ig:commento:<id>, fb:messaggio:<id>
  piattaforma text not null check (piattaforma in ('instagram','facebook','youtube','tiktok','linkedin')),
  caso text not null check (caso in ('vendere','comprare','mutuo','lavoro','materiale','altro')),
  stato text not null default 'prenotata' check (stato in ('prenotata','inviata','errore')),
  creato_il timestamptz not null default now(),
  esito_il timestamptz
);
create table if not exists public.social_lead (
  chiave text primary key,               -- piattaforma + impronta del recapito + caso
  piattaforma text not null,
  caso text not null,
  conversazione text,
  richiesta_make bigint,                 -- id di pg_net, per controllare l'esito
  creato_il timestamptz not null default now()
);
alter table public.social_config enable row level security;
alter table public.social_risposte enable row level security;
alter table public.social_lead enable row level security;
revoke all on public.social_config, public.social_risposte, public.social_lead from anon, authenticated;

create or replace function public.social_prenota(p_chiave text, p_piattaforma text, p_caso text, p_arrivato timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare c public.social_config;
begin
  select * into c from public.social_config for update;
  if not c.risposte_attive then return 'spento'; end if;
  if c.dal is null or p_arrivato is null or p_arrivato < c.dal then return 'prima della partenza'; end if;
  if (select count(*) from public.social_risposte
       where creato_il >= date_trunc('day', now() at time zone 'Europe/Rome') at time zone 'Europe/Rome') >= c.massimo_giorno
  then return 'limite del giorno'; end if;
  insert into public.social_risposte(chiave, piattaforma, caso) values (p_chiave, p_piattaforma, p_caso) on conflict do nothing;
  if not found then return 'gia trattato'; end if;
  return 'ok';
end $$;

create or replace function public.social_esito(p_chiave text, p_inviata boolean)
returns void language sql security definer set search_path = '' as $$
  update public.social_risposte set stato = case when p_inviata then 'inviata' else 'errore' end, esito_il = now()
   where chiave = p_chiave and stato = 'prenotata';
$$;

create or replace function public.social_lead_registra(
  p_piattaforma text, p_caso text, p_conversazione text, p_nome text,
  p_telefono text, p_email text default null, p_zona text default null, p_nota text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  c public.social_config; v_tel text; v_mail text; v_hook text; v_chiave text; v_req bigint; v_nota text; v_cat text;
begin
  select * into c from public.social_config;
  if not c.lead_attivi then return 'spento'; end if;
  if p_piattaforma is null or p_piattaforma not in ('instagram','facebook','youtube','tiktok','linkedin') then return 'piattaforma non valida'; end if;
  v_tel := regexp_replace(coalesce(p_telefono,''), '\D', '', 'g');
  v_tel := regexp_replace(v_tel, '^00', '');
  if length(v_tel) >= 11 and left(v_tel,2) = '39' then v_tel := substr(v_tel,3); end if;
  if v_tel !~ '^(3\d{8,9}|0\d{6,10})$' then v_tel := ''; end if;
  v_mail := lower(trim(coalesce(p_email,'')));
  if v_mail !~ '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' then v_mail := ''; end if;
  if v_tel = '' and v_mail = '' then return 'manca un recapito valido'; end if;
  select h, k into v_hook, v_cat from (values
    ('vendere','7fqc30vc6gfaqi4vgsi9neyrwijpxg1d','Vendi casa'),
    ('comprare','lkvlgk1e2yr78s3o2nt2l24h2qbt8f56','Cerca casa'),
    ('mutuo','pqbst79ud4fhpi7b64wcvmsleh1sj9hz','Mutuo & Credito'),
    ('lavoro','h4ao1l1gmh9v3yhx8kb4mdoj3gve87t9','Lavora con noi'),
    ('altro','vxi6kpwrhgfruxdf9bddsy7gjf5apxy8','Contatti')) t(c,h,k) where t.c = p_caso;
  if v_hook is null then return 'caso non valido'; end if;
  v_chiave := p_piattaforma || ':' || md5(coalesce(nullif(v_tel,''), v_mail)) || ':' || p_caso;
  insert into public.social_lead(chiave, piattaforma, caso, conversazione) values (v_chiave, p_piattaforma, p_caso, p_conversazione) on conflict do nothing;
  if not found then return 'gia registrato'; end if;
  v_nota := left(coalesce(p_nota,''), 400) || ' · Fonte: ' || p_piattaforma || ' (messaggio privato)';
  select net.http_post(
    url := 'https://hook.eu1.make.com/' || v_hook,
    body := jsonb_build_object('categoria', v_cat, 'nome', coalesce(nullif(trim(p_nome),''), 'Contatto ' || p_piattaforma),
      'email', v_mail, 'telefono', case when v_tel = '' then '' else '+39' || v_tel end,
      'marketing_consent', 'No', 'note', v_nota, 'messaggio', v_nota, 'budget', '—', 'mq', '—',
      'zona', coalesce(p_zona,''), 'indirizzo_immobile', coalesce(nullif(p_zona,''),'—'),
      'zona_operativa', '—', 'zona_target', coalesce(nullif(p_zona,''),'—'),
      '_subject', v_cat || ' – da ' || p_piattaforma),
    headers := '{"Content-Type":"application/json"}'::jsonb) into v_req;
  update public.social_lead set richiesta_make = v_req where chiave = v_chiave;
  return 'ok';
end $$;

revoke all on function public.social_prenota(text,text,text,timestamptz) from public, anon, authenticated;
revoke all on function public.social_esito(text,boolean) from public, anon, authenticated;
revoke all on function public.social_lead_registra(text,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.social_prenota(text,text,text,timestamptz), public.social_esito(text,boolean),
  public.social_lead_registra(text,text,text,text,text,text,text,text) to service_role;
