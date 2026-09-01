-- Margify: execute este arquivo no SQL Editor de um projeto Supabase novo.
-- Cada usuário autenticado acessa somente os próprios dados.

create table if not exists public.margify_collections (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  collection text not null check (collection in ('produtos', 'vendas', 'clientes', 'despesas', 'anuncios')),
  payload jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (owner_id, collection)
);

-- Necessário também para projetos que já executaram uma versão anterior deste arquivo.
alter table public.margify_collections drop constraint if exists margify_collections_collection_check;
alter table public.margify_collections
  add constraint margify_collections_collection_check
  check (collection in ('produtos', 'vendas', 'clientes', 'despesas', 'anuncios'));

alter table public.margify_collections enable row level security;

drop policy if exists "Usuário lê apenas os próprios dados" on public.margify_collections;
create policy "Usuário lê apenas os próprios dados"
  on public.margify_collections for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Usuário cria apenas os próprios dados" on public.margify_collections;
create policy "Usuário cria apenas os próprios dados"
  on public.margify_collections for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Usuário atualiza apenas os próprios dados" on public.margify_collections;
create policy "Usuário atualiza apenas os próprios dados"
  on public.margify_collections for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Usuário remove apenas os próprios dados" on public.margify_collections;
create policy "Usuário remove apenas os próprios dados"
  on public.margify_collections for delete to authenticated
  using ((select auth.uid()) = owner_id);

insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', false)
on conflict (id) do nothing;

drop policy if exists "Usuário lê as próprias fotos" on storage.objects;
create policy "Usuário lê as próprias fotos"
  on storage.objects for select to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Usuário envia as próprias fotos" on storage.objects;
create policy "Usuário envia as próprias fotos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Usuário atualiza as próprias fotos" on storage.objects;
create policy "Usuário atualiza as próprias fotos"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Usuário remove as próprias fotos" on storage.objects;
create policy "Usuário remove as próprias fotos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));
