-- ============================================================
-- Migration: add movie genres
-- Run this in the SQL Editor if you already ran supabase-schema.sql
-- before genres existed. Safe to run even if the column already exists.
-- ============================================================

alter table posts
  add column if not exists genres text[] not null default '{}';

create index if not exists posts_genres_idx on posts using gin (genres);
