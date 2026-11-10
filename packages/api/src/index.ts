import { type Db, getEntry, getKanji, searchEntries } from "@kakehashi/db";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

export interface Context {
  db: Db;
}

const t = initTRPC.context<Context>().create();

const lang = z.enum(["en", "fr"]).default("en");

export const appRouter = t.router({
  search: t.procedure
    .input(z.object({ q: z.string().trim().min(1).max(100), lang }))
    .query(({ ctx, input }) => searchEntries(ctx.db, input.q, { lang: input.lang })),

  entry: t.procedure
    .input(z.object({ id: z.number().int().positive(), lang }))
    .query(async ({ ctx, input }) => {
      const entry = await getEntry(ctx.db, input.id, input.lang);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
      return entry;
    }),

  kanji: t.procedure
    .input(z.object({ literal: z.string().refine((s) => [...s].length === 1, "one character") }))
    .query(async ({ ctx, input }) => {
      const kanji = await getKanji(ctx.db, input.literal);
      if (!kanji) throw new TRPCError({ code: "NOT_FOUND" });
      return kanji;
    }),
});

export type AppRouter = typeof appRouter;
export const createCaller = t.createCallerFactory(appRouter);
