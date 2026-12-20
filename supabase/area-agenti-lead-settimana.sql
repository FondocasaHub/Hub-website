-- Riepilogo settimanale dei lead assegnati (richiesta di Nicola del 10/12/2026: «Jarvis abbia anche
-- l'aggiornamento settimanale sui lead assegnati»).
-- Una sola funzione, usata da:
--   * l'attività del lunedì "Jarvis — riepilogo settimanale" → scrive il risultato in jarvis_dati.comparti.leadAssegnati
--     (pannello «Lead e visibilità» di Jarvis) e lo riassume nel messaggio a Nicola;
--   * la Edge Function lead-riepilogo-settimanale → email del lunedì a ogni agente (i suoi lead) e ai team manager (il team).
-- Settimana = lead ARRIVATI tra p_dal e p_al (ora di Roma). Lo stato è quello di adesso.
-- "aperti" e "followUpScaduti" guardano tutti i lead ancora aperti della persona, non solo quelli della settimana.
-- Solo service_role (e quindi l'attività e la Edge Function): i manager e gli agenti vedono i loro lead in «I miei lead».
-- Si esegue dopo area-agenti-lead-riassegnazione.sql.
create or replace function public.lead_riepilogo_settimana(p_dal date, p_al date)
returns jsonb
language sql stable security definer set search_path = public as $$
  with sett as (
    select a.* from public.lead_assegnazioni a
    where (a.creato_il at time zone 'Europe/Rome')::date between p_dal and p_al
  ),
  persone as (
    select user_id from sett
    union select unnest(assegnatari_precedenti) from sett
    union select user_id from public.lead_assegnazioni
          where stato not in ('incarico','ko') and (stato = 'nuovo' or (stato = 'follow_up' and follow_up_il < current_date))
  ),
  righe as (
    select p.id, p.nome, coalesce(p.team, 'Store') team,
      count(s.id) filter (where s.user_id = p.id)                                     ricevuti,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'listing')            listing,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'buyer')              buyer,
      count(s.id) filter (where s.user_id = p.id and s.canale = 'mutuo')              mutuo,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'nuovo')               nuovo,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'chiamato')            chiamato,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'appuntamento')        appuntamento,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'valutazione')         valutazione,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'incarico')            incarico,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'follow_up')           follow_up,
      count(s.id) filter (where s.user_id = p.id and s.stato = 'ko')                  ko,
      count(s.id) filter (where s.user_id = p.id and s.riassegnazioni > 0)            ricevutiDaRiassegnazione,
      count(s.id) filter (where p.id = any(s.assegnatari_precedenti))                 persiPerRiassegnazione
    from public.profiles p
    join persone pe on pe.user_id = p.id
    left join sett s on s.user_id = p.id or p.id = any(s.assegnatari_precedenti)
    group by p.id, p.nome, p.team
  ),
  aperti as (
    select a.user_id,
      count(*) filter (where a.stato = 'nuovo')                                     da_lavorare,
      count(*) filter (where a.stato = 'follow_up' and a.follow_up_il < current_date) fu_scaduti
    from public.lead_assegnazioni a where a.stato not in ('incarico','ko') group by 1
  ),
  agenti as (
    select r.*, coalesce(ap.da_lavorare, 0) da_lavorare, coalesce(ap.fu_scaduti, 0) fu_scaduti
    from righe r left join aperti ap on ap.user_id = r.id
  )
  select jsonb_build_object(
    'dal', p_dal, 'al', p_al,
    'aggiornato', to_char(now() at time zone 'Europe/Rome', 'DD/MM/YYYY HH24:MI'),
    'totale', jsonb_build_object(
      'ricevuti', (select count(*) from sett),
      'listing', (select count(*) from sett where canale = 'listing'),
      'buyer', (select count(*) from sett where canale = 'buyer'),
      'mutuo', (select count(*) from sett where canale = 'mutuo'),
      'nuovo', (select count(*) from sett where stato = 'nuovo'),
      'lavorati', (select count(*) from sett where stato <> 'nuovo'),
      'appuntamento', (select count(*) from sett where stato in ('appuntamento','valutazione','incarico')),
      'incarico', (select count(*) from sett where stato = 'incarico'),
      'ko', (select count(*) from sett where stato = 'ko'),
      'riassegnati', (select count(*) from sett where riassegnazioni > 0),
      'daLavorare', (select coalesce(sum(da_lavorare), 0) from aperti),
      'followUpScaduti', (select coalesce(sum(fu_scaduti), 0) from aperti)),
    'agenti', coalesce((select jsonb_agg(jsonb_build_object(
        'userId', id, 'nome', nome, 'team', team,
        'ricevuti', ricevuti, 'listing', listing, 'buyer', buyer, 'mutuo', mutuo,
        'nuovo', nuovo, 'chiamato', chiamato, 'appuntamento', appuntamento, 'valutazione', valutazione,
        'incarico', incarico, 'followUp', follow_up, 'ko', ko,
        'ricevutiDaRiassegnazione', ricevutiDaRiassegnazione, 'persiPerRiassegnazione', persiPerRiassegnazione,
        'daLavorare', da_lavorare, 'followUpScaduti', fu_scaduti)
      order by team, ricevuti desc, nome) from agenti), '[]'::jsonb)
  );
$$;
revoke execute on function public.lead_riepilogo_settimana(date, date) from public, anon, authenticated;
grant execute on function public.lead_riepilogo_settimana(date, date) to service_role;

-- Email del lunedì (Edge Function lead-riepilogo-settimanale): si attiva solo dopo il sì di Nicola alla prova.
-- 7:30 UTC = 8:30 d'inverno, 9:30 d'estate (pg_cron lavora in UTC), prima dell'attività Jarvis delle 9:13.
-- select cron.schedule('lead-riepilogo-settimanale', '30 7 * * 1', $cron$
--   select net.http_post(
--     url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/lead-riepilogo-settimanale',
--     headers := '{"Content-Type":"application/json"}'::jsonb,
--     body := '{"azione":"esegui"}'::jsonb,
--     timeout_milliseconds := 60000)
-- $cron$);
