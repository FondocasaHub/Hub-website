-- Riepilogo del lunedì alle 9 (Nicola, 21/12/2026). GIÀ APPLICATO in produzione il 21/12/2026.
-- Edge Function lead-riepilogo-lunedi: allo Store Manager i lead per consulente di tutto lo store e gli incarichi in scadenza
-- per team; a ogni Team Manager lo stesso per il suo team. Per ogni riga: nuovi in settimana, lavorati in settimana,
-- totale assegnati, totale lavorati, da lavorare.
create or replace function public.lead_riepilogo_lunedi(p_dal timestamptz, p_al timestamptz)
returns table(user_id uuid, nome text, team text, canale text, nuovi integer, lavorati_settimana integer,
              totale integer, totale_lavorati integer, da_lavorare integer)
language sql stable security definer set search_path to 'public'
as $$
  select p.id, coalesce(p.nome, p.email), coalesce(p.team, 'Store'), a.canale,
    count(*) filter (where a.creato_il >= p_dal and a.creato_il < p_al)::int,
    count(*) filter (where exists (select 1 from public.lead_eventi e where e.lead_id = a.id and e.autore is not null
                                   and e.creato_il >= p_dal and e.creato_il < p_al))::int,
    count(*)::int,
    count(*) filter (where a.stato <> 'nuovo')::int,
    count(*) filter (where a.stato = 'nuovo')::int
  from public.lead_assegnazioni a join public.profiles p on p.id = a.user_id
  where a.creato_il < p_al
  group by p.id, p.nome, p.email, p.team, a.canale
  order by 3, 2, 4;
$$;
revoke all on function public.lead_riepilogo_lunedi(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.lead_riepilogo_lunedi(timestamptz, timestamptz) to service_role;

-- Lunedì alle 9 di Roma: 7 e 8 UTC (ora solare e legale); la funzione parte solo quando a Roma sono le 9.
select cron.unschedule('lead-riepilogo-lunedi') where exists (select 1 from cron.job where jobname = 'lead-riepilogo-lunedi');
select cron.schedule('lead-riepilogo-lunedi', '0 7,8 * * 1', $$
  select net.http_post(
    url := 'https://iymxkvrgkhfaqcyxjsyz.supabase.co/functions/v1/lead-riepilogo-lunedi',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{"azione":"invia"}'::jsonb,
    timeout_milliseconds := 120000)
$$);
