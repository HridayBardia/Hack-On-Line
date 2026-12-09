import { defineConfig } from "drizzle-kit";

// Reads DATABASE_URL from .env.local for `npm run db:push`
try {
  process.loadEnvFile(".env.local");
} catch {
  // no local env file: use the variables already set
}

const url = new URL(process.env.DATABASE_URL ?? "mysql://root@localhost:3306/hackonline");

export default defineConfig({
  dialect: "mysql",
  schema: "./src/lib/server/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password) || undefined,
    database: url.pathname.slice(1),
    // TiDB Cloud only accepts encrypted connections
    ssl: url.hostname.endsWith(".tidbcloud.com") ? { rejectUnauthorized: true } : undefined,
  },
});
