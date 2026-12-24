-- Area Agenti — gli ingaggi marketing respinti non contano come incarichi (chiesto da Nicola il 24/12/2026).
-- Se lo stesso immobile viene reinviato e non è respinto, torna a contare.
create or replace function public.obiettivi_collaboratori(p_anno integer)
 returns table(profilo uuid, nome text, team text, livello text, voce text, obiettivo numeric, trimestri jsonb, reale numeric[], quota_diretta numeric, reale_diretto numeric[], note text)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with b as (
    select bc.* from budget_collaboratori bc
    join profiles p on p.id = bc.profilo
    where bc.anno = p_anno and bc.ambito = 'personale' and bc.voce in ('fatturato', 'incarichi')
      and (sono_admin() or sono_amministrazione() or bc.profilo = auth.uid()
           or (mio_ruolo() = 'manager' and p.team = mio_team()))
  ),
  fatt as (
    select b.profilo, extract(quarter from i.data_incasso)::int q, sum(i.importo) imp,
      sum(i.importo) filter (where i.produttore = b.profilo) dir
    from b join incassi i on extract(year from i.data_incasso) = p_anno
      and (i.produttore = b.profilo
           or exists (select 1 from jsonb_array_elements(i.quote) x
                      where x->>'chi' = b.profilo::text and x->>'voce' like 'Buyer%' and i.produttore <> b.profilo))
    where b.voce = 'fatturato'
    group by 1, 2
  ),
  inc as (
    select b.profilo, extract(quarter from m.data_acquisizione)::int q, count(*)::numeric n
    from b join immobili m on m.listing_id = b.profilo and extract(year from m.data_acquisizione) = p_anno
    where b.voce = 'incarichi'
      and not exists (
        select 1 from richieste_marketing r
        where r.id = m.richiesta_id and r.stato = 'respinta'
          and not exists (
            select 1 from richieste_marketing r2
            where r2.id <> r.id and r2.stato <> 'respinta'
              and lower(trim(r2.codice_annuncio)) = lower(trim(m.riferimento_vendilo))
              and regexp_replace(lower(r2.indirizzo), '[^a-z0-9]', '', 'g') = regexp_replace(lower(m.indirizzo), '[^a-z0-9]', '', 'g')))
    group by 1, 2
  )
  select b.profilo, coalesce(nullif(p.nome, ''), p.email), p.team, p.livello::text, b.voce, b.importo, b.trimestri,
    array(select coalesce(case when b.voce = 'fatturato'
                               then (select f.imp from fatt f where f.profilo = b.profilo and f.q = g)
                               else (select n.n from inc n where n.profilo = b.profilo and n.q = g) end, 0)
          from generate_series(1, 4) g order by g),
    b.quota_diretta,
    array(select coalesce(case when b.voce = 'fatturato'
                               then (select f.dir from fatt f where f.profilo = b.profilo and f.q = g)
                               else (select n.n from inc n where n.profilo = b.profilo and n.q = g) end, 0)
          from generate_series(1, 4) g order by g),
    b.note
  from b join profiles p on p.id = b.profilo
  order by p.team, 2, b.voce
$function$;
