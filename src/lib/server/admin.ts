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
      branch: profiles.branch,
      status: profiles.status,
      studyYear: profiles.studyYear,
      gradYear: profiles.gradYear,
      github: profiles.github,
      teamId: teams.id,
      team: teams.name,
      teamCode: teams.code,
      teamLeaderId: teams.leaderId,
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

export type Participant = Awaited<ReturnType<typeof listParticipants>>[number];

/** Registered participants grouped by team, largest teams first; people without a team come last. */
export async function listByTeam(search = "") {
  const rows = await listParticipants({ search, all: true });
  const groups = new Map<string, { id: string; name: string; code: string; leaderId: string; members: Participant[] }>();
  const noTeam: Participant[] = [];
  for (const row of rows) {
    if (!row.teamId || !row.team || !row.teamCode || !row.teamLeaderId) {
      noTeam.push(row);
      continue;
    }
    const group = groups.get(row.teamId) ?? { id: row.teamId, name: row.team, code: row.teamCode, leaderId: row.teamLeaderId, members: [] };
    group.members.push(row);
    groups.set(row.teamId, group);
  }
  const teamList = [...groups.values()].sort((a, b) => b.members.length - a.members.length || a.name.localeCompare(b.name));
  // The leader first, then everyone else by name
  for (const team of teamList) {
    team.members.sort((a, b) => Number(b.userId === team.leaderId) - Number(a.userId === team.leaderId) || a.name.localeCompare(b.name));
  }
  return { teams: teamList, noTeam };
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
