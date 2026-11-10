import "server-only";
import { createDb, type Db } from "@kakehashi/db";

// One connection pool per server process (survives hot reloads in development).
const globalForDb = globalThis as unknown as { db?: Db };
export const db = globalForDb.db ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
