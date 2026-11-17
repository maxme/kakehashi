DROP INDEX "glosses_en_fts_idx";--> statement-breakpoint
DROP INDEX "glosses_fr_fts_idx";--> statement-breakpoint
CREATE INDEX "glosses_en_fts_idx" ON "glosses" USING gin (to_tsvector('english', kakehashi_unaccent("text"))) WHERE "glosses"."lang" = 'en';--> statement-breakpoint
CREATE INDEX "glosses_fr_fts_idx" ON "glosses" USING gin (to_tsvector('french', kakehashi_unaccent("text"))) WHERE "glosses"."lang" = 'fr';