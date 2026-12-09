import {
  addToList,
  clearSearchHistory,
  connectedAccount,
  createErrorReport,
  createList,
  type Db,
  deleteAccount,
  deleteList,
  getEntry,
  getKanji,
  isAdmin,
  listEntries,
  listErrorReports,
  listsContaining,
  listsOf,
  preferencesOf,
  progressCount,
  REPORT_KINDS,
  REPORT_STATUSES,
  recordSearch,
  removeFromList,
  saveAccount,
  savePreferences,
  searchEntries,
  searchHistoryOf,
  setErrorReportStatus,
  syncSearchHistory,
} from "@kakehashi/db";
import { encryptToken, providers, syncAccount } from "@kakehashi/integrations";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

export interface Context {
  db: Db;
  /** The signed-in user's id, or null for anonymous requests. */
  userId: string | null;
  /** Encrypts the tokens of connected accounts (INTEGRATION_KEY); null when not configured. */
  integrationKey: string | null;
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

  entries: protectedProcedure
    .input(z.object({ id: listId, lang }))
    .query(async ({ ctx, input }) => {
      const items = await listEntries(ctx.db, ctx.userId, input.id, input.lang);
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

const SYNC_COOLDOWN_MS = 5 * 60 * 1000;

const integrations = t.router({
  /** The WaniKani account of the signed-in user, and what was synced from it. */
  status: protectedProcedure.query(async ({ ctx }) => {
    const account = await connectedAccount(ctx.db, ctx.userId, "wanikani");
    if (!account) return { connected: false as const };
    return {
      connected: true as const,
      username: account.externalUsername,
      lastSyncedAt: account.lastSyncedAt,
      lastError: account.lastError,
      items: await progressCount(ctx.db, ctx.userId, "wanikani"),
    };
  }),

  /** Checks the token with WaniKani, stores it encrypted, and syncs straight away. */
  connect: protectedProcedure
    .input(z.object({ token: z.string().trim().min(10).max(200) }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.integrationKey) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const who = await providers.wanikani?.verifyToken(input.token).catch(() => null);
      if (!who) throw new TRPCError({ code: "BAD_REQUEST", message: "token rejected" });
      await saveAccount(
        ctx.db,
        ctx.userId,
        "wanikani",
        encryptToken(input.token, ctx.integrationKey),
        who.username,
      );
      const account = await connectedAccount(ctx.db, ctx.userId, "wanikani");
      if (account) {
        await syncAccount(ctx.db, { ...account, provider: "wanikani" }, ctx.integrationKey).catch(
          () => undefined,
        );
      }
      return { username: who.username };
    }),

  /** Syncs now, at most once every five minutes. */
  syncNow: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.integrationKey) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    const account = await connectedAccount(ctx.db, ctx.userId, "wanikani");
    if (!account) throw new TRPCError({ code: "NOT_FOUND" });
    if (account.lastSyncedAt && Date.now() - account.lastSyncedAt.getTime() < SYNC_COOLDOWN_MS) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS" });
    }
    await syncAccount(ctx.db, { ...account, provider: "wanikani" }, ctx.integrationKey);
    return { items: await progressCount(ctx.db, ctx.userId, "wanikani") };
  }),

  disconnect: protectedProcedure.mutation(({ ctx }) =>
    deleteAccount(ctx.db, ctx.userId, "wanikani"),
  ),
});

/** Only administrators; the role is read from the database, not from the session. */
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (!(await isAdmin(ctx.db, ctx.userId))) throw new TRPCError({ code: "FORBIDDEN" });
  return next({ ctx });
});

/** Errors readers report on words: any signed-in reader files one, administrators handle them. */
const reports = t.router({
  create: protectedProcedure
    .input(
      z.object({
        entryId: entryId.nullable(),
        kind: z.enum(REPORT_KINDS),
        message: z.string().trim().min(3).max(1000),
      }),
    )
    .mutation(({ ctx, input }) => createErrorReport(ctx.db, ctx.userId, input)),

  list: adminProcedure
    .input(z.object({ status: z.enum([...REPORT_STATUSES, "all"] as const).default("open") }))
    .query(({ ctx, input }) => listErrorReports(ctx.db, input.status)),

  setStatus: adminProcedure
    .input(z.object({ id: z.number().int().positive(), status: z.enum(REPORT_STATUSES) }))
    .mutation(({ ctx, input }) => setErrorReportStatus(ctx.db, input.id, input.status)),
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

/** Display preferences, kept on the account so the apps can load them (the keys are the apps' own). */
const preferences = t.router({
  get: protectedProcedure.query(({ ctx }) => preferencesOf(ctx.db, ctx.userId)),

  /** Saves the given preferences and keeps the others. */
  set: protectedProcedure
    .input(
      z.object({
        themeMode: z.enum(["system", "light", "dark"]).optional(),
        palette: z.string().min(1).max(40).optional(),
        wordFont: z.string().min(1).max(40).optional(),
        exampleFont: z.string().min(1).max(40).optional(),
        glossLang: z.enum(["en", "fr"]).optional(),
      }),
    )
    .mutation(({ ctx, input }) => savePreferences(ctx.db, ctx.userId, input)),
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
  preferences,
  reports,
  integrations,
});

export type AppRouter = typeof appRouter;
export const createCaller = t.createCallerFactory(appRouter);
