-- O que cada pessoa marcou no mapa: "entendi" e a lista de pendências.
-- O conteúdo do mapa NÃO fica no banco. Usa o mesmo projeto Supabase do Minhas Tarefas.
-- Aplicar (a partir de uma pasta ligada ao projeto):  supabase db query --linked -f banco/schema.sql
create table if not exists public.mapa_marcas (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  assunto text not null check (char_length(assunto) between 1 and 80),
  entendido boolean not null default false,
  pendencia integer check (pendencia >= 0), -- posição na lista; nulo = fora dela
  atualizado_em timestamptz not null default now(),
  primary key (user_id, assunto)
);

alter table public.mapa_marcas enable row level security;

drop policy if exists "ver proprias marcas" on public.mapa_marcas;
create policy "ver proprias marcas" on public.mapa_marcas
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "criar proprias marcas" on public.mapa_marcas;
create policy "criar proprias marcas" on public.mapa_marcas
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "editar proprias marcas" on public.mapa_marcas;
create policy "editar proprias marcas" on public.mapa_marcas
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Sem apagar: desmarcar grava entendido=false, para o outro aparelho saber.
revoke all on public.mapa_marcas from anon, authenticated;
grant select, insert, update on public.mapa_marcas to authenticated;
