-- ============================================================
-- Migration: like/dislike voting + separate movie star ratings
-- Run this if your database still has the old `upvote_count`
-- single-counter system. Safe to run more than once.
-- ============================================================

-- 1. Post-level like/dislike counters (replaces upvote_count).
alter table posts
  add column if not exists like_count integer not null default 0;
alter table posts
  add column if not exists dislike_count integer not null default 0;

-- Carry over old upvotes as likes so you don't lose that signal.
update posts
set like_count = upvote_count
where like_count = 0 and upvote_count > 0;

-- 2. Atomic increment functions used by the Like/Dislike buttons.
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

-- 3. Separate 1-5 star movie rating, one row per (post, visitor).
create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  rater_id text not null,
  score smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (post_id, rater_id)
);

create index if not exists ratings_post_id_idx on ratings(post_id);

alter table ratings enable row level security;

create policy "ratings are publicly readable" on ratings
  for select using (true);
create policy "anyone can create ratings" on ratings
  for insert with check (true);
create policy "anyone can update ratings" on ratings
  for update using (true);

-- 4. The old increment_upvote function and upvote_count column are no
--    longer used by the app. Safe to remove once you've confirmed
--    like_count/dislike_count look right.
-- drop function if exists increment_upvote(uuid);
-- alter table posts drop column if exists upvote_count;
