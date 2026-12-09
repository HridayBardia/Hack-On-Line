import "server-only";
import { connect } from "@tidbcloud/serverless";
import { drizzle as drizzleMysql } from "drizzle-orm/mysql2";
import { drizzle as drizzleTidb, type TiDBServerlessDatabase } from "drizzle-orm/tidb-serverless";
import { createPool } from "mysql2/promise";
import * as schema from "./schema";

export type Db = TiDBServerlessDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { holDb?: Db };

/**
 * TiDB Cloud is reached over HTTPS (suits serverless functions).
 * Any other MySQL URL, such as a local server while developing, uses a normal connection.
 * Created on first use, so a build never needs a database.
 */
export function getDb(): Db {
  if (globalForDb.holDb) return globalForDb.holDb;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  const db = new URL(url).hostname.endsWith(".tidbcloud.com")
    ? drizzleTidb(connect({ url }), { schema })
    : (drizzleMysql(createPool({ uri: url, connectionLimit: 5, timezone: "Z" }), { schema, mode: "default" }) as unknown as Db);

  globalForDb.holDb = db;
  return db;
}

/** Rows changed by an update or delete. The two drivers report it differently. */
export function affectedRows(result: unknown): number {
  const value = Array.isArray(result) ? result[0] : result;
  const info = value as { rowsAffected?: number | null; affectedRows?: number } | undefined;
  return info?.rowsAffected ?? info?.affectedRows ?? 0;
}

export function isDuplicateError(error: unknown): boolean {
  for (let e = error as { message?: string; code?: string; cause?: unknown } | undefined; e; e = e.cause as typeof e) {
    if (e.code === "ER_DUP_ENTRY" || /duplicate entry/i.test(e.message ?? "")) return true;
  }
  return false;
}
