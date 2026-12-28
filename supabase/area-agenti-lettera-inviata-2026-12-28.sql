-- Lettera al proprietario negli incarichi in scadenza (28/12/2026, chiesto da Nicola).
-- 1) Esito «Lettera inviata» (stato «lettera»), solo per il canale scadenze: conta come lead lavorato.
-- 2) lead_salva_lettera: conserva nel lead i dati corretti a mano della lettera (dettagli.lettera).
alter table public.lead_assegnazioni drop constraint lead_assegnazioni_stato_check;
alter table public.lead_assegnazioni add constraint lead_assegnazioni_stato_check
  check (stato in ('nuovo', 'chiamato', 'lettera', 'appuntamento', 'valutazione', 'incarico', 'follow_up', 'ko'));

do $m$
declare d text := pg_get_functiondef('public.aggiorna_lead(bigint,text,text,date,text)'::regprocedure);
        v text := E'(''nuovo'', ''chiamato'', ''appuntamento'', ''valutazione'', ''incarico'', ''follow_up'', ''ko'') then\n    raise exception ''Stato non valido: %'', p_stato;\n  end if;';
begin
  if d like '%''lettera''%' then return; end if;
  if position(v in d) = 0 then raise exception 'Testo atteso non trovato in aggiorna_lead'; end if;
  execute replace(d, v, E'(''nuovo'', ''chiamato'', ''lettera'', ''appuntamento'', ''valutazione'', ''incarico'', ''follow_up'', ''ko'') then\n    raise exception ''Stato non valido: %'', p_stato;\n  end if;\n  if p_stato = ''lettera'' and l.canale <> ''scadenze'' then raise exception ''«Lettera inviata» vale solo per gli incarichi in scadenza''; end if;');
end $m$;

create or replace function public.lead_salva_lettera(p_id bigint, p_dati jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  l public.lead_assegnazioni;
  c text;
  v text;
  r jsonb := '{}'::jsonb;
begin
  select * into l from public.lead_assegnazioni where id = p_id for update;
  if not found or not public.vedo_produttivita(l.user_id) then raise exception 'Lead non trovato'; end if;
  if l.canale <> 'scadenze' then raise exception 'La lettera si salva solo negli incarichi in scadenza'; end if;
  foreach c in array array['proprietario', 'fonte', 'immobile', 'zona', 'invio', 'citta', 'data'] loop
    v := trim(coalesce(p_dati ->> c, ''));
    if length(v) > 100 then raise exception 'Testo troppo lungo nella lettera'; end if;
    r := r || jsonb_build_object(c, v);
  end loop;
  if r ->> 'fonte' not in ('', 'visura', 'annuncio', 'diretto') then raise exception 'Provenienza del nome non valida'; end if;
  if r ->> 'data' <> '' and r ->> 'data' !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Data non valida'; end if;
  r := r || jsonb_build_object('aggiornato_il', now(), 'autore', auth.uid());
  update public.lead_assegnazioni set dettagli = coalesce(dettagli, '{}'::jsonb) || jsonb_build_object('lettera', r) where id = p_id;
  insert into public.lead_eventi (lead_id, autore, stato, nota) values (p_id, auth.uid(), l.stato, 'Lettera al proprietario salvata');
  return r;
end $$;
revoke all on function public.lead_salva_lettera(bigint, jsonb) from public, anon;
grant execute on function public.lead_salva_lettera(bigint, jsonb) to authenticated, service_role;
