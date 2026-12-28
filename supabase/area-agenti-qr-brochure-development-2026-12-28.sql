-- QR personale della brochure HUB Development (28/12/2026, chiesto da Nicola).
-- fondocasahub.com/development/nome-cognome → pagina Costruttori con «Fonte: brochure · … · Consulente: nome-cognome».
-- assegna_lead dà il lead Costruttori a quella persona (fonte «brochure-development»), invece che allo Store Manager.
-- L'automazione Make avvisa già consulente, store e Team Manager; nell'Area Agenti lo vedono consulente, Team Manager e
-- Store Manager. Il canale Costruttori è «fisso»: il lead non passa a un collega dopo 12 ore. Senza QR resta a Nicola.
create or replace function public.lead_consulente_brochure(p_messaggio text)
 returns uuid language sql stable security definer set search_path to 'public' as $$
  select min(p.id::text)::uuid from public.profiles p
  where p.livello in ('new', 'junior', 'senior', 'buyer', 'team_manager', 'store_manager') and public.lead_partecipante_valido(p)
    and p_messaggio ~ '(^|· |\n)Fonte: brochure( ·|$)'
    and trim(both '-' from regexp_replace(translate(lower(trim(p.nome)), 'àáèéìíòóùú', 'aaeeiioouu'), '[^a-z]+', '-', 'g'))
        = substring(p_messaggio from '· Consulente: ([a-z-]+)')
  having count(*) = 1;
$$;
revoke all on function public.lead_consulente_brochure(text) from public, anon, authenticated;
grant execute on function public.lead_consulente_brochure(text) to service_role;

do $m$
declare d text := pg_get_functiondef('public.assegna_lead(text,text,text,text,jsonb)'::regprocedure);
        v text := E'  if scelto is null then\n    if c.modo = ''fisso'' then';
begin
  if d like '%lead_consulente_brochure%' then return; end if;
  if position(v in d) = 0 then raise exception 'Testo atteso non trovato in assegna_lead'; end if;
  execute replace(d, v, E'  if p_canale = ''costruttori'' and scelto is null then\n    scelto := public.lead_consulente_brochure(v_msg);\n    if scelto is not null then v_fonte := ''brochure-development''; end if;\n  end if;\n' || v);
end $m$;
