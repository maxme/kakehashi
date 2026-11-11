CREATE TABLE "kanji_translations" (
	"literal" text NOT NULL,
	"lang" "gloss_lang" NOT NULL,
	"source_hash" text NOT NULL,
	"meanings" text[] NOT NULL,
	"model" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kanji_translations_literal_lang_pk" PRIMARY KEY("literal","lang")
);
--> statement-breakpoint
ALTER TABLE "kanji" ADD COLUMN "meanings_fr_model" text;--> statement-breakpoint
ALTER TABLE "kanji_translations" ADD CONSTRAINT "kanji_translations_literal_kanji_literal_fk" FOREIGN KEY ("literal") REFERENCES "public"."kanji"("literal") ON DELETE cascade ON UPDATE no action;