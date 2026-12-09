import "server-only";
import { and, count, desc, eq, isNull, like, or, sql } from "drizzle-orm";
import { getDb } from "./db";
import { profiles, teamMembers, teams, unstopRecords, user } from "./schema";

// Callers must run requireAdmin() first.

export const PAGE_SIZE = 50;

export async function getCounts() {
  const db = getDb();
  const [[registered], [teamCount], [imported], [waiting]] = await Promise.all([
    db.select({ n: count() }).from(profiles),
    db.select({ n: count() }).from(teams),
    db.select({ n: count() }).from(unstopRecords),
    db
      .select({ n: count() })
      .from(unstopRecords)
      .leftJoin(user, eq(user.email, unstopRecords.email))
      .leftJoin(profiles, eq(profiles.userId, user.id))
      .where(isNull(profiles.userId)),
  ]);
  return { registered: registered.n, teams: teamCount.n, imported: imported.n, waiting: waiting.n };
}

const contains = (value: string) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;

export async function listParticipants({ search = "", page = 1, all = false } = {}) {
  const term = search.trim().toLowerCase();
  const matches = term
    ? or(
        like(sql`lower(${profiles.fullName})`, contains(term)),
        like(sql`lower(${user.email})`, contains(term)),
        like(profiles.phone, contains(term)),
        like(sql`lower(${profiles.college})`, contains(term)),
        like(sql`lower(${teams.name})`, contains(term)),
      )
    : undefined;

  const query = getDb()
    .select({
      userId: profiles.userId,
      name: profiles.fullName,
      email: user.email,
      phone: profiles.phone,
      college: profiles.college,
      status: profiles.status,
      studyYear: profiles.studyYear,
      gradYear: profiles.gradYear,
      github: profiles.github,
      team: teams.name,
      teamCode: teams.code,
      onUnstop: unstopRecords.email,
      registeredAt: profiles.createdAt,
    })
    .from(profiles)
    .innerJoin(user, eq(user.id, profiles.userId))
    .leftJoin(teamMembers, eq(teamMembers.userId, profiles.userId))
    .leftJoin(teams, eq(teams.id, teamMembers.teamId))
    .leftJoin(unstopRecords, eq(unstopRecords.email, user.email))
    .where(and(matches))
    .orderBy(desc(profiles.createdAt));

  return all ? query : query.limit(PAGE_SIZE + 1).offset((page - 1) * PAGE_SIZE);
}

/** Imported from Unstop but not yet registered on this site. */
export async function listUnclaimed(limit?: number) {
  const query = getDb()
    .select({
      email: unstopRecords.email,
      name: unstopRecords.name,
      phone: unstopRecords.phone,
      college: unstopRecords.college,
      team: unstopRecords.teamName,
    })
    .from(unstopRecords)
    .leftJoin(user, eq(user.email, unstopRecords.email))
    .leftJoin(profiles, eq(profiles.userId, user.id))
    .where(isNull(profiles.userId))
    .orderBy(unstopRecords.email);
  return limit ? query.limit(limit) : query;
}
