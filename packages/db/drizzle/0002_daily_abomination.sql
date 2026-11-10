CREATE TABLE "entry_translations" (
	"entry_id" integer NOT NULL,
	"lang" "gloss_lang" NOT NULL,
	"source_hash" text NOT NULL,
	"senses" jsonb NOT NULL,
	"model" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entry_translations_entry_id_lang_pk" PRIMARY KEY("entry_id","lang")
);
--> statement-breakpoint
ALTER TABLE "glosses" ADD COLUMN "machine" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "entry_translations" ADD CONSTRAINT "entry_translations_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;