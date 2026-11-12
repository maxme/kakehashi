import { redirect } from "next/navigation";

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Kanji details live beside the search results: this old address forwards there. */
export default async function KanjiPage({ params }: PageProps<"/kanji/[literal]">) {
  const literal = decode((await params).literal);
  redirect(`/search?k=${encodeURIComponent(literal)}`);
}
