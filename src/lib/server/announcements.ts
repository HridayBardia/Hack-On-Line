import "server-only";
import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { announcements, profiles, user } from "./schema";

// Anyone signed in and registered may read; only organisers write (callers check).

export async function listAnnouncements(limit = 50) {
  return getDb().select().from(announcements).orderBy(desc(announcements.pinned), desc(announcements.createdAt)).limit(limit);
}

export async function createAnnouncement(input: { title: string; body: string; pinned: boolean; createdBy: string }) {
  const id = randomUUID();
  await getDb().insert(announcements).values({ id, ...input });
  return id;
}

export async function setPinned(id: string, pinned: boolean) {
  await getDb().update(announcements).set({ pinned }).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: string) {
  await getDb().delete(announcements).where(eq(announcements.id, id));
}

/** Everyone who has finished registering, for an email blast. */
export async function registeredEmails() {
  const rows = await getDb().select({ email: user.email }).from(profiles).innerJoin(user, eq(user.id, profiles.userId));
  return rows.map((r) => r.email);
}
