-- QR personale delle lettere ai proprietari (27/12/2026, deciso da Nicola).
-- fondocasahub.com/lettera/nome-cognome → modulo Comincia con «Fonte: lettera · … · Consulente: nome-cognome» nelle note.
-- assegna_lead dà il contatto a quel consulente (canale listing, fonte «lettera»); se il codice non corrisponde a un
-- consulente attivo del canale si torna al rating. Restano valide la regola dei 30 giorni (cliente già in registro) e
-- quella delle 12 ore. I contatti dalle lettere non contano nella quota del rating: chi li porta non perde lead dal sito.
create or replace function public.lead_consulente_lettera(p_messaggio text)
 returns uuid language sql stable security definer set search_path to 'public' as $$
  select min(p.id::text)::uuid from public.profiles p, public.lead_canali c
  where c.canale = 'listing' and p.livello = any (c.livelli) and public.lead_partecipante_valido(p)
    and p_messaggio ~ '(^|· )Fonte: lettera( ·|$)'
    and trim(both '-' from regexp_replace(translate(lower(trim(p.nome)), 'àáèéìíòóùú', 'aaeeiioouu'), '[^a-z]+', '-', 'g'))
        = substring(p_messaggio from '· Consulente: ([a-z-]+)')
  having count(*) = 1;
$$;
revoke all on function public.lead_consulente_lettera(text) from public, anon, authenticated;
grant execute on function public.lead_consulente_lettera(text) to service_role;

do $m$
declare d text; v text;
begin
  d := pg_get_functiondef('public.assegna_lead(text,text,text,text,jsonb)'::regprocedure);
  if d not like '%lead_consulente_lettera%' then
    v := E'  if scelto is null then\n    if c.modo = ''fisso'' then';
    if position(v in d) = 0 then raise exception 'Testo atteso non trovato in assegna_lead'; end if;
    execute replace(d, v, E'  if p_canale = ''listing'' and scelto is null then\n    scelto := public.lead_consulente_lettera(v_msg);\n    if scelto is not null then v_fonte := ''lettera''; end if;\n  end if;\n' || v);
  end if;
  d := pg_get_functiondef('public.lead_scegli(text,uuid[])'::regprocedure);
  if d not like '%''lettera''%' then
    v := '      and (not alt or coalesce(a.fonte, '''') !~* ''SH-[0-9]+'')';
    if position(v in d) = 0 then raise exception 'Testo atteso non trovato in lead_scegli'; end if;
    execute replace(d, v, v || E'\n      and coalesce(a.fonte, '''') <> ''lettera''');
  end if;
end $m$;
