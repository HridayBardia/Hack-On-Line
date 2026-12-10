import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "./db";
import { firebaseSignIn } from "./firebase-sign-in";
import * as schema from "./schema";

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");

  return betterAuth({
    secret,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDb(), { provider: "mysql", schema }),
    // The session is kept in a signed cookie for 5 minutes, so most pages skip a database lookup.
    // Signing out clears it at once; a session ended elsewhere stops working within 5 minutes.
    session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
    plugins: [firebaseSignIn(), nextCookies()], // nextCookies must stay last
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** Created on first use, so a build never needs the secrets. */
export function getAuth() {
  return (instance ??= createAuth());
}
