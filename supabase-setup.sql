-- Run this file in Supabase Dashboard -> SQL Editor -> New query.
create table if not exists public.songs (
  id integer primary key,
  title text not null,
  artist text,
  album text,
  mood text,
  audio_url text not null,
  cover_url text,
  created_at timestamptz not null default now()
);

alter table public.songs enable row level security;
drop policy if exists "Songs are readable by everyone" on public.songs;
create policy "Songs are readable by everyone"
  on public.songs for select to anon, authenticated using (true);

-- Public bucket lets the browser stream audio and display cover art.
insert into storage.buckets (id, name, public)
values ('music', 'music', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read music files" on storage.objects;
create policy "Public can read music files"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'music');
