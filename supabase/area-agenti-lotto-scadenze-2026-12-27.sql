-- Incarichi in scadenza: lotto settimanale (27/12/2026, deciso da Nicola).
-- Ogni lunedì (o il primo giorno aperto della settimana) ogni consulente riceve immobili fino ad averne 100 da lavorare nel lotto.
-- I 30 giorni senza stato partono dall'ingresso nel lotto (conteggio_da); fuori dal lotto un immobile non cambia consulente.
-- Ordine: prima chi ha il civico, poi le vie con più immobili dello stesso consulente, poi gli annunci online da più tempo.
alter table public.lead_assegnazioni add column if not exists lotto_dal date;
comment on column public.lead_assegnazioni.lotto_dal is 'Incarichi in scadenza: giorno di ingresso nel lotto settimanale del consulente; vuoto = in attesa.';

-- Se l'immobile cambia consulente, aspetta il prossimo lotto del nuovo consulente.
create or replace function public.scadenze_fuori_lotto() returns trigger
 language plpgsql set search_path to 'public' as $$
begin
  new.lotto_dal := null; new.conteggio_da := null;
  return new;
end $$;
drop trigger if exists scadenze_fuori_lotto on public.lead_assegnazioni;
create trigger scadenze_fuori_lotto before update of user_id on public.lead_assegnazioni
  for each row when (new.canale = 'scadenze' and new.user_id is distinct from old.user_id)
  execute function public.scadenze_fuori_lotto();

create or replace function public.scadenze_lotto_settimana(p_quanti integer default 100)
 returns integer language plpgsql security definer set search_path to 'public' as $$
declare
  oggi date := (now() at time zone 'Europe/Rome')::date;
  n integer;
begin
  if public.giorno_chiuso(oggi) then return 0; end if;
  perform pg_advisory_xact_lock(hashtext('scadenze_lotto'));
  -- Un solo lotto a settimana
  if exists (select 1 from public.lead_assegnazioni where canale = 'scadenze' and lotto_dal >= date_trunc('week', oggi)::date) then return 0; end if;
  with aperti as (
    select user_id, count(*) c from public.lead_assegnazioni
    where canale = 'scadenze' and stato = 'nuovo' and lotto_dal is not null group by 1
  ),
  attesa as (
    select a.id, a.user_id, a.dettagli->>'online_dal' online_dal,
      (coalesce(a.dettagli->>'titolo', '') ~* '\m(via|viale|corso|piazza|piazzetta|vico|vicolo|largo|calata|salita|discesa|traversa|parco|strada)\s[^,]+,?\s*[0-9]+') civico,
      count(*) over (partition by a.user_id, lower(nullif(a.dettagli->>'via', ''))) stessa_via, lower(a.dettagli->>'via') via
    from public.lead_assegnazioni a
    where a.canale = 'scadenze' and a.stato = 'nuovo' and a.lotto_dal is null
  ),
  fila as (
    select t.*, row_number() over (partition by t.user_id
      order by t.civico desc, (t.via is not null and t.via <> '') desc, t.stessa_via desc, t.via, t.online_dal nulls last, t.id) pos
    from attesa t
  )
  update public.lead_assegnazioni a set lotto_dal = oggi, conteggio_da = now()
  from fila f left join aperti ap on ap.user_id = f.user_id
  where a.id = f.id and f.pos <= p_quanti - coalesce(ap.c, 0);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.scadenze_lotto_settimana(integer) from public, anon, authenticated;
grant execute on function public.scadenze_lotto_settimana(integer) to service_role;

-- riassegna_lead_scaduti: unica modifica, gli incarichi in scadenza contano solo se sono nel lotto.
do $m$
declare d text := pg_get_functiondef('public.riassegna_lead_scaduti(integer,boolean)'::regprocedure);
        v text := 'where a.stato = ''nuovo'' and c.modo not in (''fisso'', ''alternato'')';
begin
  if d like '%a.lotto_dal is not null%' then return; end if;
  if position(v in d) = 0 then raise exception 'Testo atteso non trovato in riassegna_lead_scaduti'; end if;
  execute replace(d, v, v || E'\n      and (a.canale <> ''scadenze'' or a.lotto_dal is not null)');
end $m$;

-- 04:10 UTC: prima dell'orario di apertura, da lunedì a sabato; la funzione lavora una sola volta a settimana.
select cron.schedule('scadenze-lotto-settimana', '10 4 * * 1-6', 'select public.scadenze_lotto_settimana(100)');
