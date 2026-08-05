-- ============================================================
-- Migration: add post image URL
-- Run this in the SQL Editor if you already ran supabase-schema.sql
-- before image_url existed. Safe to run even if the column already
-- exists.
-- ============================================================

alter table posts
  add column if not exists image_url text;
