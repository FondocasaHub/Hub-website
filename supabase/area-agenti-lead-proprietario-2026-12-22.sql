-- Incarichi in scadenza: il consulente salva nel lead nome, cognome, telefono ed email (facoltativa) del proprietario,
-- presi dalla notizia sviluppata su quell'immobile (richiesta di Nicola, 22/12/2026). Già applicata al database
-- (migrazione lead_salva_proprietario). Stessi permessi di aggiorna_lead (vedo_produttivita);
-- i dati vanno in dettagli->'proprietario', nessuna tabella cambia.
create or replace function public.lead_salva_proprietario(p_id bigint, p_nome text, p_cognome text, p_telefono text, p_email text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  l public.lead_assegnazioni;
  v_nome text := nullif(trim(coalesce(p_nome, '')), '');
  v_cognome text := nullif(trim(coalesce(p_cognome, '')), '');
  v_tel text := nullif(trim(coalesce(p_telefono, '')), '');
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_prop jsonb;
begin
  select * into l from public.lead_assegnazioni where id = p_id for update;
  if not found or not public.vedo_produttivita(l.user_id) then raise exception 'Lead non trovato'; end if;
  if l.canale <> 'scadenze' then raise exception 'I dati del proprietario si salvano solo negli incarichi in scadenza'; end if;
  if v_nome is null or v_cognome is null or v_tel is null then raise exception 'Servono nome, cognome e telefono del proprietario'; end if;
  if length(v_nome) > 80 or length(v_cognome) > 80 then raise exception 'Nome o cognome troppo lungo'; end if;
  if v_tel !~ '^\+?[0-9 ./()-]{6,25}$' then raise exception 'Telefono non valido'; end if;
  if v_email is not null and (length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'Email non valida'; end if;

  v_prop := jsonb_build_object('nome', v_nome, 'cognome', v_cognome, 'telefono', v_tel, 'email', v_email,
                               'aggiornato_il', now(), 'autore', auth.uid());
  update public.lead_assegnazioni
     set dettagli = coalesce(dettagli, '{}'::jsonb) || jsonb_build_object('proprietario', v_prop)
   where id = p_id;

  insert into public.lead_eventi (lead_id, autore, stato, nota)
  values (p_id, auth.uid(), l.stato, 'Dati del proprietario aggiornati');
  return v_prop;
end $function$;

revoke all on function public.lead_salva_proprietario(bigint, text, text, text, text) from public, anon;
grant execute on function public.lead_salva_proprietario(bigint, text, text, text, text) to authenticated;
