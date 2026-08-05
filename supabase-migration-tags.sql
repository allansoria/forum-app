-- ============================================================
-- Migration: add tags to posts
-- Run this in the SQL Editor if you already ran supabase-schema.sql
-- before tags existed. Safe to run even if the column already exists.
-- ============================================================

alter table posts
  add column if not exists tags text[] not null default '{}';

-- Speeds up "posts with this tag" filtering if you ever move
-- filtering server-side instead of in the browser.
create index if not exists posts_tags_idx on posts using gin (tags);
