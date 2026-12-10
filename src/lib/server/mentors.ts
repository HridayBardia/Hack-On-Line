import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { getSubmissionStatus } from "./judging";
import { mentorAssignments, mentors, profiles, teamMembers, teams, user } from "./schema";

// Callers check who is asking (organiser, mentor or participant) before using these.

export async function getMentor(email: string) {
  const [row] = await getDb().select().from(mentors).where(eq(mentors.email, email)).limit(1);
  return row ?? null;
}

export async function listMentors() {
  return getDb().select().from(mentors).orderBy(asc(mentors.name));
}

export async function addMentor(email: string, name: string, meetingLink: string | null) {
  await getDb().insert(mentors).values({ email, name, meetingLink }).onDuplicateKeyUpdate({ set: { name, meetingLink } });
}

/** Removes the mentor and frees their teams. */
export async function removeMentor(email: string) {
  await getDb().transaction(async (tx) => {
    await tx.delete(mentorAssignments).where(eq(mentorAssignments.mentorEmail, email));
    await tx.delete(mentors).where(eq(mentors.email, email));
  });
}

/**
 * Gives teams to a mentor, replacing any previous mentor those teams had.
 * Teams the mentor is a member of are skipped.
 */
export async function assignTeamsToMentor(mentorEmail: string, teamIds: string[]) {
  const db = getDb();
  const own = await db
    .select({ teamId: teamMembers.teamId })
    .from(teamMembers)
    .innerJoin(user, eq(user.id, teamMembers.userId))
    .where(eq(user.email, mentorEmail));
  const ownTeams = new Set(own.map((row) => row.teamId));
  const wanted = teamIds.filter((id) => !ownTeams.has(id));

  for (const teamId of wanted) {
    await db.insert(mentorAssignments).values({ teamId, mentorEmail }).onDuplicateKeyUpdate({ set: { mentorEmail } });
  }
  return { assigned: wanted.length, skipped: teamIds.length - wanted.length };
}

export async function unassignTeam(teamId: string) {
  await getDb().delete(mentorAssignments).where(eq(mentorAssignments.teamId, teamId));
}

/** Every team with its mentor, if any. For the organiser's table. */
export async function listTeamsWithMentors() {
  return getDb()
    .select({ id: teams.id, name: teams.name, members: teams.memberCount, mentorEmail: mentorAssignments.mentorEmail, mentor: mentors.name })
    .from(teams)
    .leftJoin(mentorAssignments, eq(mentorAssignments.teamId, teams.id))
    .leftJoin(mentors, eq(mentors.email, mentorAssignments.mentorEmail))
    .orderBy(asc(teams.name));
}

/** The mentor a team has, for the participant's portal. */
export async function mentorOfTeam(teamId: string) {
  const [row] = await getDb()
    .select({ name: mentors.name, meetingLink: mentors.meetingLink })
    .from(mentorAssignments)
    .innerJoin(mentors, eq(mentors.email, mentorAssignments.mentorEmail))
    .where(eq(mentorAssignments.teamId, teamId))
    .limit(1);
  return row ?? null;
}

/** A mentor's teams with their members' names and colleges (no phone numbers or emails) and README. */
export async function mentorTeams(mentorEmail: string) {
  const db = getDb();
  const mine = await db
    .select({ id: teams.id, name: teams.name, code: teams.code })
    .from(mentorAssignments)
    .innerJoin(teams, eq(teams.id, mentorAssignments.teamId))
    .where(eq(mentorAssignments.mentorEmail, mentorEmail))
    .orderBy(asc(teams.name));
  if (!mine.length) return [];

  const members = await db
    .select({ teamId: teamMembers.teamId, name: profiles.fullName, college: profiles.college })
    .from(teamMembers)
    .innerJoin(profiles, eq(profiles.userId, teamMembers.userId))
    .where(inArray(teamMembers.teamId, mine.map((t) => t.id)))
    .orderBy(asc(teamMembers.joinedAt));
  const submissions = await Promise.all(mine.map((t) => getSubmissionStatus(t.id)));

  return mine.map((team, i) => ({
    ...team,
    members: members.filter((m) => m.teamId === team.id),
    hasReadme: submissions[i] !== null,
    liveUrl: submissions[i]?.liveUrl ?? null,
    repoUrl: submissions[i]?.repoUrl ?? null,
  }));
}
