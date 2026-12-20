-- «Conoscersi»: scheda personale di ogni collaboratore e diario delle One to One (richiesta di Nicola, 20/12/2026).
-- Applicata in Supabase il 20/12/2026 (migrazione conoscersi_collaboratori). Pagina: src/area-agenti/Conoscersi.jsx.
-- Dati personali e familiari (facoltativi, raccolti con il consenso della persona): li vede e li scrive SOLO l'admin (Nicola).
create table if not exists public.persona_collaboratori (
  profilo uuid primary key references public.profiles(id) on delete cascade,
  dati jsonb not null default '{}'::jsonb,
  consenso_il date,
  aggiornato_il timestamptz not null default now(),
  aggiornato_da uuid default auth.uid()
);
create table if not exists public.persona_note (
  id bigserial primary key,
  profilo uuid not null references public.profiles(id) on delete cascade,
  data date not null default current_date,
  tipo text not null default 'one to one' check (tipo in ('one to one','colloquio','ricorrenza','altro')),
  emerso text not null default '',
  impegni text not null default '',
  creato_il timestamptz not null default now(),
  creato_da uuid default auth.uid()
);
create index if not exists persona_note_profilo_idx on public.persona_note(profilo, data desc);
alter table public.persona_collaboratori enable row level security;
alter table public.persona_note enable row level security;
create policy "conoscersi: solo admin" on public.persona_collaboratori for all to authenticated using (public.sono_admin()) with check (public.sono_admin());
create policy "conoscersi note: solo admin" on public.persona_note for all to authenticated using (public.sono_admin()) with check (public.sono_admin());
grant select, insert, update, delete on public.persona_collaboratori, public.persona_note to authenticated;
grant usage on sequence public.persona_note_id_seq to authenticated;
