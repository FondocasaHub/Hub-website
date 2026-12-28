-- Customer Care: A1 (14 giorni senza visite) è un invito a /cercacasa, non un sondaggio (Nicola, 28/12/2026).
-- ESEGUITO il 28/12/2026 con l'ok di Nicola. Cambia solo customer_care_prenota: per A1 niente sondaggio, niente limite dei 30 giorni.
-- Permessi invariati (create or replace li conserva).

create or replace function public.customer_care_prenota(p_chiave text, p_momento text, p_contatto bigint, p_nome text, p_forma text,
  p_user uuid default null, p_ruolo text default null, p_consenso boolean default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_motivo text; v_codice text; v_sondaggio bigint; v_id bigint;
begin
  perform pg_advisory_xact_lock(p_contatto);
  if exists (select 1 from public.customer_care_invii where chiave = p_chiave) then return jsonb_build_object('ok', false, 'motivo', 'già mandato'); end if;
  v_motivo := public.customer_care_blocco(p_contatto);
  if v_motivo is null and p_momento like 'R%' and p_consenso is not true then v_motivo := 'consenso marketing non verificato'; end if;
  if v_motivo is null and p_momento not in ('A1','R1','R2','R3','R4') and exists (select 1 from public.sondaggi
    where contatto_vendilo = p_contatto and momento <> 'R1' and creato_il > now() - interval '30 days') then v_motivo := 'sondaggio ricevuto da meno di 30 giorni'; end if;
  if v_motivo is not null then return jsonb_build_object('ok', false, 'motivo', v_motivo); end if;
  if p_momento not in ('A1','R2','R3','R4') then
    v_codice := public.sondaggio_crea(p_chiave, p_momento, p_contatto, p_nome, p_forma, p_user, p_ruolo);
    select id into v_sondaggio from public.sondaggi where chiave = p_chiave;
  end if;
  insert into public.customer_care_invii (chiave, momento, contatto_vendilo, sondaggio_id, codice)
  values (p_chiave, p_momento, p_contatto, v_sondaggio, v_codice) returning id into v_id;
  return jsonb_build_object('ok', true, 'invio', v_id, 'link', 'https://www.fondocasahub.com/sondaggio#' || v_codice);
end $$;
