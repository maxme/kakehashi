ALTER TABLE "entry_readings" ADD COLUMN "loose" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX "entry_readings_loose_idx" ON "entry_readings" USING btree ("loose");