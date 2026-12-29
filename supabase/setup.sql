-- Run this whole file once in Supabase: SQL Editor, New query, paste, Run.
-- It is safe to run again.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- The list of people allowed to edit. Visitors can never read it.
create table if not exists private.owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table private.owners enable row level security;

-- True only when the signed in person is the owner.
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.owners where user_id = (select auth.uid())) $$;
revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated;

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Diane Kaye Ancheta',
  headline text not null default '',
  about text not null default '',
  email text not null default '',
  links jsonb not null default '[]',
  texts jsonb not null default '{}',
  theme text not null default 'navy',
  default_mode text not null default 'light' check (default_mode in ('light', 'dark', 'system')),
  resume_path text not null default ''
);
-- Adds the newer columns if an earlier version of this file was already run.
alter table public.settings add column if not exists links jsonb not null default '[]';
alter table public.settings add column if not exists texts jsonb not null default '{}';
insert into public.settings (id) values (1) on conflict do nothing;

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text not null default '',
  sort int not null default 0
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null check (url ~* '^https?://'),
  tags text not null default '',
  image_path text not null default '',
  published boolean not null default true,
  sort int not null default 0
);
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  year text not null default '',
  file_path text not null default '',
  sort int not null default 0
);

-- Everyone may read. Only the owner may change anything.
alter table public.settings enable row level security;
revoke all on public.settings from anon, authenticated;
grant select on public.settings to anon, authenticated;
grant insert, update, delete on public.settings to authenticated;
drop policy if exists "read" on public.settings;
drop policy if exists "owner changes" on public.settings;
create policy "read" on public.settings for select to anon, authenticated using (true);
create policy "owner changes" on public.settings for all to authenticated
using ((select public.is_owner())) with check ((select public.is_owner()));

alter table public.photos enable row level security;
revoke all on public.photos from anon, authenticated;
grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;
drop policy if exists "read" on public.photos;
drop policy if exists "owner changes" on public.photos;
create policy "read" on public.photos for select to anon, authenticated using (true);
create policy "owner changes" on public.photos for all to authenticated
using ((select public.is_owner())) with check ((select public.is_owner()));

alter table public.projects enable row level security;
revoke all on public.projects from anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
drop policy if exists "read" on public.projects;
drop policy if exists "owner changes" on public.projects;
create policy "read" on public.projects for select to anon, authenticated using (published or (select public.is_owner()));
create policy "owner changes" on public.projects for all to authenticated
using ((select public.is_owner())) with check ((select public.is_owner()));

alter table public.certificates enable row level security;
revoke all on public.certificates from anon, authenticated;
grant select on public.certificates to anon, authenticated;
grant insert, update, delete on public.certificates to authenticated;
drop policy if exists "read" on public.certificates;
drop policy if exists "owner changes" on public.certificates;
create policy "read" on public.certificates for select to anon, authenticated using (true);
create policy "owner changes" on public.certificates for all to authenticated
using ((select public.is_owner())) with check ((select public.is_owner()));

-- File storage: 10 MB per file, pictures and PDFs only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio owner files" on storage.objects;
create policy "portfolio owner files" on storage.objects for all to authenticated
using (bucket_id = 'portfolio' and (select public.is_owner()))
with check (bucket_id = 'portfolio' and (select public.is_owner()));
