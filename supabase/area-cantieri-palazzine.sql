-- Cantieri: palazzina e pertinenze comprese per ogni unità (28/12/2026). Solo aggiunte, nessun dato esistente cambia.
alter table public.cantiere_unita add column if not exists palazzina text, add column if not exists compreso text;

-- area_cantiere(): stesso testo di prima, più «palazzina» e «compreso» dentro ogni unità.
do $$
declare
  prima text := pg_get_functiondef('public.area_cantiere(bigint)'::regprocedure);
  dopo text := replace(prima, '''piano'', u.piano,', '''piano'', u.piano, ''palazzina'', u.palazzina, ''compreso'', u.compreso,');
begin
  if position('u.palazzina' in prima) > 0 then return; end if;
  if dopo = prima then raise exception 'area_cantiere() è diversa dal previsto: aggiornarla a mano'; end if;
  execute dopo;
end $$;
