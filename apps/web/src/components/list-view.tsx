"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { WordBadges } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type Word = Awaited<ReturnType<typeof trpc.lists.entries.query>>[number];

/** The words in one list, with a link to each and a way to remove it. */
export function ListView({ listId, lang }: { listId: number; lang: Lang }) {
  const m = messages(lang);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [name, setName] = useState<string | null>(null);
  const [words, setWords] = useState<Word[] | null>(null);
  const [missing, setMissing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [lists, entries] = await Promise.all([
        trpc.lists.list.query(),
        trpc.lists.entries.query({ id: listId, lang }),
      ]);
      setName(lists.find((l) => l.id === listId)?.name ?? null);
      setWords(entries);
    } catch {
      setMissing(true);
    }
  }, [listId, lang]);

  useEffect(() => {
    if (signedIn && Number.isInteger(listId)) load();
  }, [signedIn, listId, load]);

  if (isPending) return <p className="text-muted">{m.account.loading}</p>;
  if (!signedIn) return <SignInPrompt message={m.account.signInSeeLists} lang={lang} />;
  if (missing) return <p className="text-muted">{m.account.listMissing}</p>;

  async function remove(entryId: number) {
    await trpc.lists.remove.mutate({ listId, entryId });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/lists" className="text-sm text-accent hover:underline">
          {m.lists.allLists}
        </Link>
        <h1 className="mt-2 text-3xl font-bold">{name ?? m.account.listTitle}</h1>
      </div>
      {words === null ? (
        <p className="text-muted">{m.account.loading}</p>
      ) : words.length === 0 ? (
        <p className="text-muted">{m.account.noWords}</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {words.map((w) => (
            <li key={w.entryId} className="flex items-center gap-4 px-4 py-3">
              <Link
                href={`/search?q=${encodeURIComponent(w.reading)}&id=${w.entryId}`}
                className="flex min-w-0 flex-1 flex-col gap-1 hover:text-accent"
              >
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <ListHeadword word={w} />
                  <WordBadges rank={w.rank} frequency={w.frequency} jlpt={w.jlpt} lang={lang} />
                </span>
                {w.gloss && <span className="truncate text-sm text-muted">{w.gloss}</span>}
              </Link>
              <button
                type="button"
                onClick={() => remove(w.entryId)}
                className="relative text-sm text-muted after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-danger"
              >
                {m.account.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * The headword with its furigana above the kanji (as in the word page). A kana word has no
 * furigana, so it is shown as it is.
 */
function ListHeadword({ word }: { word: Word }) {
  const className = "font-word-jp text-2xl font-bold";
  if (word.kanji === null || word.furigana === null) {
    return (
      <span lang="ja" className={className}>
        {word.kanji ?? word.reading}
      </span>
    );
  }
  return (
    <span lang="ja" className={className}>
      {word.furigana.map((segment, i) =>
        segment.reading ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
          <ruby key={i}>
            {segment.text}
            <rt className="text-[0.5em] font-normal text-muted">{segment.reading}</rt>
          </ruby>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
          <span key={i}>{segment.text}</span>
        ),
      )}
    </span>
  );
}
