-- Gloss search ignores accents: "surement" finds "sûrement". The unaccent dictionary strips
-- them; the wrapper is IMMUTABLE so it can appear in the full-text indexes on glosses.
CREATE EXTENSION IF NOT EXISTS unaccent;--> statement-breakpoint
CREATE OR REPLACE FUNCTION kakehashi_unaccent(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
  AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;
