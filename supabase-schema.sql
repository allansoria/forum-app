-- ============================================================
-- The Corkboard — Supabase schema
-- Run this in your Supabase project's SQL Editor
-- (Project -> SQL Editor -> New Query -> paste -> Run)
-- ============================================================

-- Needed for gen_random_uuid()
create extension if not exists pgcrypto;

-- ---------- POSTS ----------
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_name text not null,
  author_id text not null,
  tags text[] not null default '{}',
  genres text[] not null default '{}',
  image_url text,
  like_count integer not null default 0,
  dislike_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- COMMENTS ----------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  content text not null,
  author_name text not null,
  author_id text not null,
  created_at timestamptz not null default now()
);

-- ---------- RATINGS ----------
-- A separate concept from post likes/dislikes above: this is each
-- visitor's 1-5 star rating of the movie the post discusses. One row
-- per (post, rater) — rating again just updates your existing score
-- rather than adding another row, so the average stays meaningful.
create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  rater_id text not null,
  score smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (post_id, rater_id)
);

-- Helpful indexes
create index if not exists comments_post_id_idx on comments(post_id);
create index if not exists posts_tags_idx on posts using gin (tags);
create index if not exists posts_genres_idx on posts using gin (genres);
create index if not exists ratings_post_id_idx on ratings(post_id);

-- ---------- LIKES / DISLIKES ----------
-- Unlimited: anyone can like or dislike any post any number of times.
-- Each click just adds 1 to the relevant counter. These functions make
-- the increment atomic so two clicks (from anyone, anywhere) landing
-- at the same instant both still count, instead of racing on a
-- read-then-write from the client.
create or replace function increment_like(post_id uuid)
returns void
language sql
as $$
  update posts set like_count = like_count + 1 where id = post_id;
$$;

create or replace function increment_dislike(post_id uuid)
returns void
language sql
as $$
  update posts set dislike_count = dislike_count + 1 where id = post_id;
$$;

grant execute on function increment_like(uuid) to anon, authenticated;
grant execute on function increment_dislike(uuid) to anon, authenticated;

-- ============================================================
-- Row Level Security
-- This app has NO real authentication — "identity" is just a
-- random id + display name stored in the visitor's browser.
-- These policies are wide open (anyone can read/write/delete
-- anything) so the app works out of the box. That's fine for a
-- class project, but do not use this schema as-is for anything
-- that holds real user data. A safer follow-up step is to add
-- Supabase Auth and scope update/delete to auth.uid() = author_id.
-- ============================================================

alter table posts enable row level security;
alter table comments enable row level security;
alter table ratings enable row level security;

create policy "posts are publicly readable" on posts
  for select using (true);
create policy "anyone can create posts" on posts
  for insert with check (true);
create policy "anyone can update posts" on posts
  for update using (true);
create policy "anyone can delete posts" on posts
  for delete using (true);

create policy "comments are publicly readable" on comments
  for select using (true);
create policy "anyone can create comments" on comments
  for insert with check (true);
create policy "anyone can update comments" on comments
  for update using (true);
create policy "anyone can delete comments" on comments
  for delete using (true);

create policy "ratings are publicly readable" on ratings
  for select using (true);
create policy "anyone can create ratings" on ratings
  for insert with check (true);
create policy "anyone can update ratings" on ratings
  for update using (true);
