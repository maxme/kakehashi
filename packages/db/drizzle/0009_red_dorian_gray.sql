CREATE TABLE "sentence_translations" (
	"sentence_id" integer NOT NULL,
	"lang" "gloss_lang" NOT NULL,
	"source_hash" text NOT NULL,
	"text" text NOT NULL,
	"model" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sentence_translations_sentence_id_lang_pk" PRIMARY KEY("sentence_id","lang")
);
--> statement-breakpoint
ALTER TABLE "sentences" ADD COLUMN "fr_model" text;