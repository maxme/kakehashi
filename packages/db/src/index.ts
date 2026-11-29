import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Local Postgres from docker/docker-compose.yml; set DATABASE_URL anywhere else. */
export const DEFAULT_DATABASE_URL = "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";

export function createDb(url = process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL) {
  const client = postgres(url);
  return drizzle(client, { schema });
}

export type Db = ReturnType<typeof createDb>;
export * from "./entry";
export * from "./error-reports";
export * from "./integrations";
export * as schema from "./schema";
export * from "./search";
export * from "./sentence-stats";
export * from "./suggest";
export * from "./user-data";
