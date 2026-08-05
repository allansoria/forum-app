-- ============================================================
-- Migration: unlimited upvotes
-- Run this if your database still has the old `upvotes` table
-- (one row per post+voter, one vote per browser). This switches
-- to a plain counter on posts.upvote_count that anyone can
-- increment any number of times.
-- ============================================================

-- 1. Add the counter column.
alter table posts
  add column if not exists upvote_count integer not null default 0;

-- 2. Backfill it from whatever votes already exist, so you don't
--    lose the upvotes people already gave under the old system.
update posts
set upvote_count = coalesce(
  (select count(*) from upvotes u where u.post_id = posts.id),
  0
)
where upvote_count = 0;

-- 3. Atomic increment function used by every upvote click.
create or replace function increment_upvote(post_id uuid)
returns void
language sql
as $$
  update posts set upvote_count = upvote_count + 1 where id = post_id;
$$;

grant execute on function increment_upvote(uuid) to anon, authenticated;

-- 4. The old upvotes table is no longer read or written by the app.
--    Safe to drop once you've confirmed the new counter looks right.
-- drop table if exists upvotes;
