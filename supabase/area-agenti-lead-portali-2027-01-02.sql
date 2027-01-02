-- Area Agenti — Richieste dai portali Immobiliare.it e Idealista (chieste da Nicola il 2/1/2027).
-- Gli scenari Make «HUB - Richieste portali» (9554384) e «HUB - Risposte richieste portali» (9554391)
-- registrano qui ogni richiesta, oltre a mandare le email. Tre canali, mai riassegnati, sollecito dopo 12 ore:
--   portali:         acquirente → Buyer del team dell'immobile; se il team non si riconosce, Store Manager;
--   portali-mutuo:   il cliente chiede il mutuo → Angela Chiocca (fisso del canale mutuo), Di Pinto per i suoi immobili;
--   portali-vendita: il cliente deve vendere → titolare dell'incarico; se non si riconosce, Store Manager.
-- Canali separati da «buyer»: non spostano la rotazione di Cerca casa e non bloccano la guida delle 18 (che salta chi è già in «buyer»).
insert into public.lead_canali (canale, modo, livelli, fisso_user, sollecito, note) values
 ('portali', 'fisso', null, null, true, 'Richieste da Immobiliare.it e Idealista: alla buyer del team dell''immobile, altrimenti allo Store Manager. Mai riassegnati (Nicola, 2/1/2027)'),
 ('portali-mutuo', 'fisso', null, null, true, 'Cliente dei portali che chiede il mutuo: Angela Chiocca, o Vincenzo Di Pinto per i suoi immobili (Nicola, 2/1/2027)'),
 ('portali-vendita', 'fisso', null, null, true, 'Cliente dei portali che deve vendere: al titolare dell''incarico, altrimenti allo Store Manager (Nicola, 2/1/2027)')
on conflict (canale) do nothing;

-- p: tipo (acquisto | mutuo | vendita), email, nome, telefono, portale, riferimento, immobile, team, titolare (parte prima di @), messaggio
create or replace function public.lead_portale_registra(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_tipo text := p->>'tipo';
  v_canale text := case v_tipo when 'acquisto' then 'portali' when 'mutuo' then 'portali-mutuo' when 'vendita' then 'portali-vendita' end;
  v_email text := lower(nullif(trim(p->>'email'), ''));
  v_tel text := nullif(trim(p->>'telefono'), '');
  v_nome text := nullif(trim(p->>'nome'), '');
  v_rif text := nullif(trim(p->>'riferimento'), '');
  v_imm text := nullif(trim(p->>'immobile'), '');
  v_msg text := nullif(trim(p->>'messaggio'), '');
  v_fonte text := lower(nullif(trim(p->>'portale'), ''));
  v_tit text := lower(nullif(trim(p->>'titolare'), ''));
  v_tit_id uuid; v_tit_nome text; v_user uuid; v bigint; o public.lead_assegnazioni;
begin
  if v_canale is null then raise exception 'Tipo non valido'; end if;
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Email non valida'; end if;

  select pr.id, pr.nome into v_tit_id, v_tit_nome from public.profiles pr
  where v_tit is not null and public.lead_partecipante_valido(pr)
    and (lower(pr.email) = v_tit || '@fondocasa.it' or (v_tit = 'nicola.nigido' and pr.livello = 'store_manager'))
  order by pr.id limit 1;

  if v_tipo = 'acquisto' then
    select pr.id into v_user from public.profiles pr
    where pr.livello = 'buyer' and pr.team = p->>'team' and public.lead_partecipante_valido(pr) order by pr.id limit 1;
  elsif v_tipo = 'vendita' then
    v_user := v_tit_id;
  else
    if v_tit = 'vincenzo.dipinto' then v_user := v_tit_id; end if;
    if v_user is null then select c.fisso_user into v_user from public.lead_canali c where c.canale = 'mutuo'; end if;
  end if;
  if v_user is null then
    select pr.id into v_user from public.profiles pr where pr.livello = 'store_manager' and pr.attivo order by pr.id limit 1;
  end if;

  perform pg_advisory_xact_lock(hashtext('lead_portale:' || v_canale || v_email));
  -- Risposta al pulsante: nome, telefono e immobile si prendono dalla richiesta già registrata
  if v_tipo <> 'acquisto' then
    select * into o from public.lead_assegnazioni a where a.canale = 'portali' and lower(a.cliente_email) = v_email
    order by (a.dettagli->>'riferimento' is not distinct from v_rif) desc, a.id desc limit 1;
    v_nome := coalesce(o.cliente_nome, v_nome); v_tel := coalesce(v_tel, o.cliente_telefono);
    v_imm := coalesce(v_imm, o.dettagli->>'immobile'); v_fonte := coalesce(v_fonte, o.fonte);
  end if;

  -- Stesso cliente con un lead ancora aperto dalla stessa persona: si aggiunge allo storico
  select a.id into v from public.lead_assegnazioni a
  where a.canale = v_canale and a.user_id = v_user and a.stato not in ('incarico', 'ko')
    and a.creato_il > now() - interval '30 days' and lower(a.cliente_email) = v_email
  order by a.id desc limit 1;
  if v is not null then
    insert into public.lead_eventi (lead_id, autore, stato, nota)
    values (v, null, null, left('Il cliente ha scritto di nuovo dai portali' || coalesce(': ' || v_imm, '') || coalesce(' (rif. ' || v_rif || ')', '')
            || coalesce('. ' || v_msg, ''), 800));
    return jsonb_build_object('lead_id', v, 'gia_presente', true);
  end if;

  insert into public.lead_assegnazioni (canale, fonte, user_id, chiave_lead, cliente_nome, cliente_telefono, cliente_email, cliente_zona, messaggio, dettagli)
  values (v_canale, left(coalesce(v_fonte, 'portale'), 60), v_user, encode(digest(v_canale || ':' || v_email, 'sha256'), 'hex'),
          left(coalesce(v_nome, v_email), 120), left(v_tel, 40), left(v_email, 160), left(v_imm, 200), left(v_msg, 2000),
          jsonb_strip_nulls(jsonb_build_object('riferimento', v_rif, 'immobile', v_imm, 'titolare', coalesce(v_tit_nome, 'da abbinare'))))
  returning id into v;
  return jsonb_build_object('lead_id', v, 'gia_presente', false);
end $$;
revoke all on function public.lead_portale_registra(jsonb) from public, anon, authenticated;
grant execute on function public.lead_portale_registra(jsonb) to service_role;
