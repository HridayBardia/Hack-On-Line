import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";
import { getDb } from "./db";
import { profiles } from "./schema";

export type CurrentUser = { id: string; email: string; name: string };

export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const requestHeaders = await headers();
  const result = await getAuth().api.getSession({ headers: requestHeaders });
  if (!result) return null;
  const { id, email, name } = result.user;
  return { id, email: email.toLowerCase(), name };
});

export const getProfile = cache(async (userId: string) => {
  const [row] = await getDb().select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return row ?? null;
});

/** Signed in, or sent to the login page and brought back to `next` afterwards. */
export async function requireUser(next = "/portal"): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Signed in and registration form completed. */
export async function requireRegistered(next = "/portal") {
  const user = await requireUser(next);
  const profile = await getProfile(user.id);
  if (!profile) redirect(`/register?next=${encodeURIComponent(next)}`);
  return { user, profile };
}

export function isAdmin(email: string): boolean {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

/** Anyone who is not an organiser gets a plain "not found". */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/admin");
  if (!isAdmin(user.email)) notFound();
  return user;
}
