CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TYPE "public"."gloss_lang" AS ENUM('en', 'fr');--> statement-breakpoint
CREATE TYPE "public"."progress_kind" AS ENUM('vocab', 'kanji', 'grammar');--> statement-breakpoint
CREATE TYPE "public"."provider" AS ENUM('wanikani', 'bunpro');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"id" integer PRIMARY KEY NOT NULL,
	"rank" integer DEFAULT 1000 NOT NULL,
	"jlpt" smallint
);
--> statement-breakpoint
CREATE TABLE "entry_kanji" (
	"id" serial PRIMARY KEY NOT NULL,
	"entry_id" integer NOT NULL,
	"position" smallint NOT NULL,
	"text" text NOT NULL,
	"priority" text[] DEFAULT '{}' NOT NULL,
	"info" text[] DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entry_readings" (
	"id" serial PRIMARY KEY NOT NULL,
	"entry_id" integer NOT NULL,
	"position" smallint NOT NULL,
	"text" text NOT NULL,
	"hiragana" text NOT NULL,
	"romaji" text NOT NULL,
	"no_kanji" boolean DEFAULT false NOT NULL,
	"restrict_to" text[] DEFAULT '{}' NOT NULL,
	"priority" text[] DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entry_sentences" (
	"entry_id" integer NOT NULL,
	"sentence_id" integer NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	CONSTRAINT "entry_sentences_entry_id_sentence_id_pk" PRIMARY KEY("entry_id","sentence_id")
);
--> statement-breakpoint
CREATE TABLE "external_progress" (
	"user_id" text NOT NULL,
	"provider" "provider" NOT NULL,
	"kind" "progress_kind" NOT NULL,
	"key" text NOT NULL,
	"external_id" text,
	"level" smallint,
	"stage" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "external_progress_user_id_provider_kind_key_pk" PRIMARY KEY("user_id","provider","kind","key")
);
--> statement-breakpoint
CREATE TABLE "glosses" (
	"id" serial PRIMARY KEY NOT NULL,
	"sense_id" integer NOT NULL,
	"entry_id" integer NOT NULL,
	"lang" "gloss_lang" NOT NULL,
	"position" smallint NOT NULL,
	"text" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "integration_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"provider" "provider" NOT NULL,
	"token_encrypted" text NOT NULL,
	"external_username" text,
	"last_synced_at" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kanji" (
	"literal" text PRIMARY KEY NOT NULL,
	"stroke_count" smallint NOT NULL,
	"grade" smallint,
	"jlpt" smallint,
	"frequency" integer,
	"radical" smallint,
	"on_readings" text[] DEFAULT '{}' NOT NULL,
	"kun_readings" text[] DEFAULT '{}' NOT NULL,
	"nanori" text[] DEFAULT '{}' NOT NULL,
	"meanings_en" text[] DEFAULT '{}' NOT NULL,
	"meanings_fr" text[] DEFAULT '{}' NOT NULL,
	"stroke_svg" text,
	"component_tree" jsonb
);
--> statement-breakpoint
CREATE TABLE "kanji_components" (
	"kanji" text NOT NULL,
	"component" text NOT NULL,
	CONSTRAINT "kanji_components_kanji_component_pk" PRIMARY KEY("kanji","component")
);
--> statement-breakpoint
CREATE TABLE "list_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"list_id" integer NOT NULL,
	"entry_id" integer,
	"kanji" text,
	"note" text,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "list_items_one_target" CHECK (("list_items"."entry_id" IS NULL) <> ("list_items"."kanji" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "lists" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "search_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"query" text NOT NULL,
	"lang" "gloss_lang",
	"clicked_entry_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "senses" (
	"id" serial PRIMARY KEY NOT NULL,
	"entry_id" integer NOT NULL,
	"position" smallint NOT NULL,
	"parts_of_speech" text[] DEFAULT '{}' NOT NULL,
	"fields" text[] DEFAULT '{}' NOT NULL,
	"misc" text[] DEFAULT '{}' NOT NULL,
	"info" text
);
--> statement-breakpoint
CREATE TABLE "sentences" (
	"id" integer PRIMARY KEY NOT NULL,
	"ja" text NOT NULL,
	"furigana" jsonb,
	"en" text,
	"fr" text
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"preferred_lang" "gloss_lang" DEFAULT 'en' NOT NULL,
	"history_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entry_kanji" ADD CONSTRAINT "entry_kanji_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entry_readings" ADD CONSTRAINT "entry_readings_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entry_sentences" ADD CONSTRAINT "entry_sentences_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entry_sentences" ADD CONSTRAINT "entry_sentences_sentence_id_sentences_id_fk" FOREIGN KEY ("sentence_id") REFERENCES "public"."sentences"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "external_progress" ADD CONSTRAINT "external_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "glosses" ADD CONSTRAINT "glosses_sense_id_senses_id_fk" FOREIGN KEY ("sense_id") REFERENCES "public"."senses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "glosses" ADD CONSTRAINT "glosses_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_accounts" ADD CONSTRAINT "integration_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kanji_components" ADD CONSTRAINT "kanji_components_kanji_kanji_literal_fk" FOREIGN KEY ("kanji") REFERENCES "public"."kanji"("literal") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_items" ADD CONSTRAINT "list_items_list_id_lists_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."lists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_items" ADD CONSTRAINT "list_items_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_items" ADD CONSTRAINT "list_items_kanji_kanji_literal_fk" FOREIGN KEY ("kanji") REFERENCES "public"."kanji"("literal") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lists" ADD CONSTRAINT "lists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "search_history" ADD CONSTRAINT "search_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "search_history" ADD CONSTRAINT "search_history_clicked_entry_id_entries_id_fk" FOREIGN KEY ("clicked_entry_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "senses" ADD CONSTRAINT "senses_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "entry_kanji_text_idx" ON "entry_kanji" USING btree ("text");--> statement-breakpoint
CREATE INDEX "entry_kanji_text_trgm_idx" ON "entry_kanji" USING gin ("text" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "entry_kanji_entry_idx" ON "entry_kanji" USING btree ("entry_id");--> statement-breakpoint
CREATE INDEX "entry_readings_hiragana_idx" ON "entry_readings" USING btree ("hiragana");--> statement-breakpoint
CREATE INDEX "entry_readings_romaji_idx" ON "entry_readings" USING btree ("romaji");--> statement-breakpoint
CREATE INDEX "entry_readings_hiragana_trgm_idx" ON "entry_readings" USING gin ("hiragana" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "entry_readings_entry_idx" ON "entry_readings" USING btree ("entry_id");--> statement-breakpoint
CREATE INDEX "entry_sentences_sentence_idx" ON "entry_sentences" USING btree ("sentence_id");--> statement-breakpoint
CREATE INDEX "external_progress_key_idx" ON "external_progress" USING btree ("user_id","key");--> statement-breakpoint
CREATE INDEX "glosses_entry_idx" ON "glosses" USING btree ("entry_id");--> statement-breakpoint
CREATE INDEX "glosses_sense_idx" ON "glosses" USING btree ("sense_id");--> statement-breakpoint
CREATE INDEX "glosses_lower_idx" ON "glosses" USING btree ("lang",lower("text"));--> statement-breakpoint
CREATE INDEX "glosses_en_fts_idx" ON "glosses" USING gin (to_tsvector('english', "text")) WHERE "glosses"."lang" = 'en';--> statement-breakpoint
CREATE INDEX "glosses_fr_fts_idx" ON "glosses" USING gin (to_tsvector('french', "text")) WHERE "glosses"."lang" = 'fr';--> statement-breakpoint
CREATE UNIQUE INDEX "integration_accounts_user_provider_uq" ON "integration_accounts" USING btree ("user_id","provider");--> statement-breakpoint
CREATE INDEX "kanji_components_component_idx" ON "kanji_components" USING btree ("component");--> statement-breakpoint
CREATE UNIQUE INDEX "list_items_entry_uq" ON "list_items" USING btree ("list_id","entry_id");--> statement-breakpoint
CREATE UNIQUE INDEX "list_items_kanji_uq" ON "list_items" USING btree ("list_id","kanji");--> statement-breakpoint
CREATE INDEX "lists_user_idx" ON "lists" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "search_history_user_idx" ON "search_history" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "senses_entry_idx" ON "senses" USING btree ("entry_id");