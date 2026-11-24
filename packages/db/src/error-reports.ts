import { desc, eq, sql } from "drizzle-orm";
import type { Db } from "./index";
import { errorReports, users } from "./schema";
import { headwords } from "./user-data";

export const REPORT_KINDS = ["translation", "reading", "example", "other"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const REPORT_STATUSES = ["open", "resolved", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export interface ErrorReportRow {
  id: number;
  kind: ReportKind;
  message: string;
  status: ReportStatus;
  createdAt: Date;
  resolvedAt: Date | null;
  /** The reported word, or null when the report is not about one or the word is gone. */
  word: { entryId: number; kanji: string | null; reading: string } | null;
  reporter: { name: string; email: string } | null;
}

/** A reader's report about a word (or about nothing in particular, when entryId is null). */
export async function createErrorReport(
  db: Db,
  userId: string,
  report: { entryId: number | null; kind: ReportKind; message: string },
): Promise<number> {
  const [row] = await db
    .insert(errorReports)
    .values({ userId, ...report })
    .returning({ id: errorReports.id });
  if (!row) throw new Error("the report was not stored");
  return row.id;
}

/** The reports with a status ("all" for every one), newest first. */
export async function listErrorReports(
  db: Db,
  status: ReportStatus | "all",
  limit = 200,
): Promise<ErrorReportRow[]> {
  const rows = await db
    .select({
      id: errorReports.id,
      kind: errorReports.kind,
      message: errorReports.message,
      status: errorReports.status,
      createdAt: errorReports.createdAt,
      resolvedAt: errorReports.resolvedAt,
      entryId: errorReports.entryId,
      reporterName: users.name,
      reporterEmail: users.email,
    })
    .from(errorReports)
    .leftJoin(users, eq(users.id, errorReports.userId))
    .where(status === "all" ? sql`true` : eq(errorReports.status, status))
    .orderBy(desc(errorReports.createdAt), desc(errorReports.id))
    .limit(limit);
  const ids = [...new Set(rows.map((r) => r.entryId).filter((id): id is number => id !== null))];
  const words = await headwords(db, ids);
  return rows.map((r) => {
    const word = r.entryId === null ? undefined : words.get(r.entryId);
    return {
      id: r.id,
      kind: r.kind as ReportKind,
      message: r.message,
      status: r.status as ReportStatus,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
      word: word ?? null,
      reporter:
        r.reporterEmail === null ? null : { name: r.reporterName ?? "", email: r.reporterEmail },
    };
  });
}

/** Marks a report resolved, dismissed or open again. */
export async function setErrorReportStatus(db: Db, id: number, status: ReportStatus) {
  await db
    .update(errorReports)
    .set({ status, resolvedAt: status === "open" ? null : sql`now()` })
    .where(eq(errorReports.id, id));
}

/** Whether the account has the administrator role. */
export async function isAdmin(db: Db, userId: string): Promise<boolean> {
  const [row] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.role === "admin";
}
