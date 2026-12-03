-- Area Agenti — Ricevute di lettura delle comunicazioni (richiesta di Nicola del 3/12/2026).
-- Da eseguire dopo area-agenti-avvisi-personali.sql.
-- Una riga = un collaboratore ha confermato di aver letto una comunicazione.
-- Ognuno conferma solo per sé e solo ciò che può vedere; la ricevuta non si modifica e non si toglie.
-- Le ricevute spariscono solo se l'Admin elimina la comunicazione o il profilo.

create table public.avvisi_letture (
  avviso_id bigint not null references public.avvisi(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  letta_il timestamptz not null default now(),
  primary key (avviso_id, user_id)
);
create index avvisi_letture_utente on public.avvisi_letture (user_id);

alter table public.avvisi_letture enable row level security;

create policy "ricevute: vedo le mie, l'admin tutte" on public.avvisi_letture
  for select to authenticated using (public.sono_admin() or (public.mio_ruolo() is not null and user_id = auth.uid()));
-- La ricerca in "avvisi" passa dalle sue regole: trova solo le comunicazioni che chi conferma può vedere.
create policy "ricevute: confermo le mie" on public.avvisi_letture
  for insert to authenticated with check (
    public.mio_ruolo() is not null and user_id = auth.uid()
    and exists (select 1 from public.avvisi a where a.id = avviso_id));

-- Si può scrivere solo il numero della comunicazione: persona e ora le mette il database.
revoke all on public.avvisi_letture from public, anon, authenticated;
grant select on public.avvisi_letture to authenticated;
grant insert (avviso_id) on public.avvisi_letture to authenticated;

select count(*) as ricevute from public.avvisi_letture;
