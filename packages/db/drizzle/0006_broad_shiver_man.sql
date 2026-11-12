CREATE TABLE "entry_frequencies" (
	"entry_id" integer NOT NULL,
	"source" text NOT NULL,
	"rank" integer NOT NULL,
	"usage" real NOT NULL,
	CONSTRAINT "entry_frequencies_entry_id_source_pk" PRIMARY KEY("entry_id","source")
);
--> statement-breakpoint
ALTER TABLE "entry_frequencies" ADD CONSTRAINT "entry_frequencies_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;