import "server-only";
import type { GlossLang } from "@kakehashi/db";
import { cookies } from "next/headers";

export const LANG_COOKIE = "lang";

/** Language of meanings and translations, chosen with the EN/FR toggle. */
export async function getLang(): Promise<GlossLang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "fr" ? "fr" : "en";
}
