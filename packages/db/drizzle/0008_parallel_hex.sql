CREATE TABLE "word_furigana" (
	"kanji" text NOT NULL,
	"reading" text NOT NULL,
	"segments" jsonb NOT NULL,
	CONSTRAINT "word_furigana_kanji_reading_pk" PRIMARY KEY("kanji","reading")
);
