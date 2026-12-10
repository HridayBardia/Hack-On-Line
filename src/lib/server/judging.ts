import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, eq, inArray } from "drizzle-orm";
import { type Scores, weightedTotal } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";
import { chain, findClashes, type SlotLike } from "@/lib/slots";
import { affectedRows, getDb } from "./db";
import { assignments, jurors, profiles, scores, submissions, teamMembers, teams, user } from "./schema";

// Callers check who is asking (participant, juror or organiser) before using these.

export async function getSubmission(teamId: string) {
  const [row] = await getDb().select().from(submissions).where(eq(submissions.teamId, teamId)).limit(1);
  return row ?? null;
}

/** Whether this juror has at least one slot with the team. */
export async function jurorAssignedTo(jurorEmail: string, teamId: string) {
  const [row] = await getDb()
    .select({ id: assignments.id })
    .from(assignments)
    .where(and(eq(assignments.jurorEmail, jurorEmail), eq(assignments.teamId, teamId)))
    .limit(1);
  return Boolean(row);
}

/** Every team's submitted links, by team id, for the organisers' export. */
export async function listSubmissionLinks() {
  const rows = await getDb()
    .select({ teamId: submissions.teamId, liveUrl: submissions.liveUrl, repoUrl: submissions.repoUrl })
    .from(submissions);
  return new Map(rows.map((r) => [r.teamId, r]));
}

/** Whether a team has submitted, and when, without loading the README itself (up to 200 KB). */
export async function getSubmissionStatus(teamId: string) {
  const [row] = await getDb()
    .select({ updatedAt: submissions.updatedAt, liveUrl: submissions.liveUrl, repoUrl: submissions.repoUrl })
    .from(submissions)
    .where(eq(submissions.teamId, teamId))
    .limit(1);
  return row ?? null;
}

/**
 * Saves a team's project. With a README it creates or replaces the submission;
 * without one it updates only the links of the submission already there.
 * Returns false when there is no README yet and none was given.
 */
export async function saveSubmission(teamId: string, userId: string, project: { readme?: string; liveUrl: string; repoUrl: string }) {
  const { readme, liveUrl, repoUrl } = project;
  const db = getDb();
  if (readme === undefined) {
    const updated = await db
      .update(submissions)
      .set({ liveUrl, repoUrl, uploadedBy: userId, updatedAt: new Date() })
      .where(eq(submissions.teamId, teamId));
    return affectedRows(updated) > 0;
  }
  await db
    .insert(submissions)
    .values({ teamId, uploadedBy: userId, readme, liveUrl, repoUrl })
    .onDuplicateKeyUpdate({ set: { uploadedBy: userId, readme, liveUrl, repoUrl, updatedAt: new Date() } });
  return true;
}

/** A team's judging slots. Jurors on the same call appear as one slot. */
export async function teamSlots(teamId: string) {
  const rows = await getDb()
    .select({ round: assignments.round, startsAt: assignments.startsAt, minutes: assignments.minutes, meetingLink: assignments.meetingLink })
    .from(assignments)
    .where(eq(assignments.teamId, teamId))
    .orderBy(asc(assignments.startsAt));
  const unique = new Map(rows.map((r) => [`${r.round}|${r.startsAt.getTime()}|${r.meetingLink}`, r]));
  return [...unique.values()];
}

export async function getJuror(email: string) {
  const [row] = await getDb().select().from(jurors).where(eq(jurors.email, email)).limit(1);
  return row ?? null;
}

export async function listJurors() {
  return getDb().select().from(jurors).orderBy(asc(jurors.name));
}

export async function addJuror(email: string, name: string) {
  await getDb().insert(jurors).values({ email, name }).onDuplicateKeyUpdate({ set: { name } });
}

/** Removes the juror along with their assignments and scores. */
export async function removeJuror(email: string) {
  await getDb().transaction(async (tx) => {
    const own = await tx.select({ id: assignments.id }).from(assignments).where(eq(assignments.jurorEmail, email));
    if (own.length) await tx.delete(scores).where(inArray(scores.assignmentId, own.map((a) => a.id)));
    await tx.delete(assignments).where(eq(assignments.jurorEmail, email));
    await tx.delete(jurors).where(eq(jurors.email, email));
  });
}

export async function listTeams() {
  return getDb().select({ id: teams.id, name: teams.name, members: teams.memberCount }).from(teams).orderBy(asc(teams.name));
}

export type Batch = { jurorEmail: string; round: number; teamIds: string[]; startsAt: Date; minutes: number; meetingLink: string };

/** Every slot as plain times, for spotting double bookings. */
const allSlots = () =>
  getDb()
    .select({ id: assignments.id, teamId: assignments.teamId, jurorEmail: assignments.jurorEmail, startsAt: assignments.startsAt, minutes: assignments.minutes })
    .from(assignments);

/** A readable line for each double booking a proposed slot would cause. */
function clashLines(proposed: SlotLike, existing: SlotLike[], names: Map<string, string>) {
  const when = (slot: SlotLike) => `${formatTime(slot.startsAt.getTime())} on ${formatDay(slot.startsAt.getTime())}`;
  return findClashes(proposed, existing).map(({ kind, with: other }) =>
    kind === "team"
      ? `${names.get(proposed.teamId) ?? "A team"} already has another call at ${when(other)}.`
      : `${other.jurorEmail} is already booked at ${when(other)} with ${names.get(other.teamId) ?? "another team"}.`,
  );
}

/**
 * Gives the teams back-to-back slots with one juror. Assigning the same team, juror
 * and round again moves the slot and keeps any score. Returns the teams skipped
 * because the juror is a member of them, the teams written, and any double bookings.
 * Double bookings are saved anyway: organisers sometimes do this on purpose.
 */
export async function assignTeams({ jurorEmail, round, teamIds, startsAt, minutes, meetingLink }: Batch) {
  const db = getDb();
  const own = await db
    .select({ teamId: teamMembers.teamId })
    .from(teamMembers)
    .innerJoin(user, eq(user.id, teamMembers.userId))
    .where(eq(user.email, jurorEmail));
  const ownTeams = new Set(own.map((row) => row.teamId));
  const wanted = teamIds.filter((teamId) => !ownTeams.has(teamId));

  const [existing, everyTeam] = await Promise.all([allSlots(), listTeams()]);
  const names = new Map(everyTeam.map((t) => [t.id, t.name]));

  const warnings: string[] = [];
  const written: string[] = [];
  for (const slot of chain(wanted, startsAt, minutes)) {
    // The row this write replaces (same team, juror and round) must not clash with itself
    const [replaced] = await db
      .select({ id: assignments.id })
      .from(assignments)
      .where(and(eq(assignments.teamId, slot.teamId), eq(assignments.jurorEmail, jurorEmail), eq(assignments.round, round)))
      .limit(1);
    warnings.push(...clashLines({ ...slot, id: replaced?.id, jurorEmail }, existing, names));

    await db
      .insert(assignments)
      .values({ id: randomUUID(), teamId: slot.teamId, jurorEmail, round, startsAt: slot.startsAt, minutes, meetingLink })
      .onDuplicateKeyUpdate({ set: { startsAt: slot.startsAt, minutes, meetingLink } });
    written.push(slot.teamId);
    existing.push({ id: replaced?.id, teamId: slot.teamId, jurorEmail, startsAt: slot.startsAt, minutes });
  }
  return { assigned: wanted.length, skipped: teamIds.length - wanted.length, written, warnings };
}

/** One slot with its team's name, for editing it or reminding the team. */
export async function getSlot(id: string) {
  const [row] = await getDb()
    .select({
      id: assignments.id,
      teamId: assignments.teamId,
      team: teams.name,
      jurorEmail: assignments.jurorEmail,
      round: assignments.round,
      startsAt: assignments.startsAt,
      minutes: assignments.minutes,
      meetingLink: assignments.meetingLink,
    })
    .from(assignments)
    .innerJoin(teams, eq(teams.id, assignments.teamId))
    .where(eq(assignments.id, id))
    .limit(1);
  return row ?? null;
}

/** Changes one slot's time, length and link. The score stays. Returns any double bookings it causes. */
export async function updateSlot(id: string, change: { startsAt: Date; minutes: number; meetingLink: string }) {
  const slot = await getSlot(id);
  if (!slot) return null;
  const [existing, everyTeam] = await Promise.all([allSlots(), listTeams()]);
  const names = new Map(everyTeam.map((t) => [t.id, t.name]));
  const warnings = clashLines({ id, teamId: slot.teamId, jurorEmail: slot.jurorEmail, ...change }, existing, names);
  await getDb().update(assignments).set(change).where(eq(assignments.id, id));
  return { slot: { ...slot, ...change }, warnings };
}

export async function removeAssignment(id: string) {
  await getDb().transaction(async (tx) => {
    await tx.delete(scores).where(eq(scores.assignmentId, id));
    await tx.delete(assignments).where(eq(assignments.id, id));
  });
}

/** Every assignment, or one juror's, with its score if given. */
export async function listAssignments(jurorEmail?: string) {
  const rows = await getDb()
    .select({
      id: assignments.id,
      teamId: assignments.teamId,
      team: teams.name,
      jurorEmail: assignments.jurorEmail,
      juror: jurors.name,
      round: assignments.round,
      startsAt: assignments.startsAt,
      minutes: assignments.minutes,
      meetingLink: assignments.meetingLink,
      criteria: scores.criteria,
      feedback: scores.feedback,
    })
    .from(assignments)
    .innerJoin(teams, eq(teams.id, assignments.teamId))
    .innerJoin(jurors, eq(jurors.email, assignments.jurorEmail))
    .leftJoin(scores, eq(scores.assignmentId, assignments.id))
    .where(jurorEmail ? eq(assignments.jurorEmail, jurorEmail) : undefined)
    .orderBy(asc(assignments.round), asc(assignments.startsAt));
  return rows.map((r) => ({ ...r, total: r.criteria ? weightedTotal(r.criteria) : null }));
}

/** One assignment, only if it belongs to this juror. */
export async function getJurorAssignment(id: string, jurorEmail: string) {
  const db = getDb();
  const [assignment] = await db
    .select({
      id: assignments.id,
      teamId: assignments.teamId,
      team: teams.name,
      round: assignments.round,
      startsAt: assignments.startsAt,
      minutes: assignments.minutes,
      meetingLink: assignments.meetingLink,
      criteria: scores.criteria,
      feedback: scores.feedback,
    })
    .from(assignments)
    .innerJoin(teams, eq(teams.id, assignments.teamId))
    .leftJoin(scores, eq(scores.assignmentId, assignments.id))
    .where(and(eq(assignments.id, id), eq(assignments.jurorEmail, jurorEmail)))
    .limit(1);
  if (!assignment) return null;

  // Jurors see names and colleges only, never phone numbers or email addresses
  const [members, submission] = await Promise.all([
    db
      .select({ name: profiles.fullName, college: profiles.college })
      .from(teamMembers)
      .innerJoin(profiles, eq(profiles.userId, teamMembers.userId))
      .where(eq(teamMembers.teamId, assignment.teamId))
      .orderBy(asc(teamMembers.joinedAt)),
    getSubmission(assignment.teamId),
  ]);
  return { ...assignment, members, submission };
}

export async function saveScore(assignmentId: string, criteria: Scores, feedback: string | null) {
  await getDb()
    .insert(scores)
    .values({ assignmentId, criteria, feedback })
    .onDuplicateKeyUpdate({ set: { criteria, feedback, updatedAt: new Date() } });
}

/** Per team: the average of its jurors' totals in each round, best first. */
export async function results() {
  const all = await listAssignments();
  const byTeam = new Map<string, { team: string; rounds: Record<number, number[]> }>();
  for (const a of all) {
    if (a.total === null) continue;
    const entry = byTeam.get(a.teamId) ?? { team: a.team, rounds: {} };
    (entry.rounds[a.round] ??= []).push(a.total);
    byTeam.set(a.teamId, entry);
  }

  const mean = (values: number[]) => Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
  return [...byTeam.values()]
    .map(({ team, rounds }) => {
      const perRound: Record<number, number> = {};
      for (const [round, totals] of Object.entries(rounds)) perRound[Number(round)] = mean(totals);
      return { team, perRound, average: mean(Object.values(perRound)) };
    })
    .sort((a, b) => b.average - a.average);
}

