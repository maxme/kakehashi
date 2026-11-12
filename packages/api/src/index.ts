import {
  addToList,
  clearSearchHistory,
  createList,
  type Db,
  deleteList,
  getEntry,
  getKanji,
  listEntries,
  listsContaining,
  listsOf,
  recordSearch,
  removeFromList,
  searchEntries,
  searchHistoryOf,
  syncSearchHistory,
} from "@kakehashi/db";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

export interface Context {
  db: Db;
  /** The signed-in user's id, or null for anonymous requests. */
  userId: string | null;
}

const t = initTRPC.context<Context>().create();

const lang = z.enum(["en", "fr"]).default("en");
const listId = z.number().int().positive();
const entryId = z.number().int().positive();
const listName = z.string().trim().min(1).max(60);

/** Only for signed-in users; narrows `userId` to a string. */
const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { db: ctx.db, userId: ctx.userId } });
});

const lists = t.router({
  list: protectedProcedure.query(({ ctx }) => listsOf(ctx.db, ctx.userId)),

  create: protectedProcedure
    .input(z.object({ name: listName }))
    .mutation(({ ctx, input }) => createList(ctx.db, ctx.userId, input.name)),

  delete: protectedProcedure
    .input(z.object({ id: listId }))
    .mutation(({ ctx, input }) => deleteList(ctx.db, ctx.userId, input.id)),

  entries: protectedProcedure.input(z.object({ id: listId })).query(async ({ ctx, input }) => {
    const items = await listEntries(ctx.db, ctx.userId, input.id);
    if (!items) throw new TRPCError({ code: "NOT_FOUND" });
    return items;
  }),

  add: protectedProcedure.input(z.object({ listId, entryId })).mutation(async ({ ctx, input }) => {
    if (!(await addToList(ctx.db, ctx.userId, input.listId, input.entryId))) {
      throw new TRPCError({ code: "NOT_FOUND" });
    }
  }),

  remove: protectedProcedure
    .input(z.object({ listId, entryId }))
    .mutation(async ({ ctx, input }) => {
      if (!(await removeFromList(ctx.db, ctx.userId, input.listId, input.entryId))) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
    }),

  /** Which of the user's lists contain this entry (to show its saved state). */
  containing: protectedProcedure
    .input(z.object({ entryId }))
    .query(({ ctx, input }) => listsContaining(ctx.db, ctx.userId, input.entryId)),
});

const history = t.router({
  list: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(200).default(50) }))
    .query(({ ctx, input }) => searchHistoryOf(ctx.db, ctx.userId, input.limit)),

  record: protectedProcedure
    .input(z.object({ query: z.string().trim().min(1).max(100), lang }))
    .mutation(({ ctx, input }) => recordSearch(ctx.db, ctx.userId, input.query, input.lang)),

  /** Adds the searches made while signed out, once the user signs in. */
  sync: protectedProcedure
    .input(
      z.object({
        items: z
          .array(
            z.object({
              query: z.string().trim().min(1).max(100),
              lang,
              createdAt: z.coerce.date(),
            }),
          )
          .max(200),
      }),
    )
    .mutation(({ ctx, input }) => syncSearchHistory(ctx.db, ctx.userId, input.items)),

  clear: protectedProcedure.mutation(({ ctx }) => clearSearchHistory(ctx.db, ctx.userId)),
});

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

  lists,
  history,
});

export type AppRouter = typeof appRouter;
export const createCaller = t.createCallerFactory(appRouter);
