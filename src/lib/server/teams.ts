import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { and, asc, eq, inArray, lt, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { teamsOpen, TEAM_MAX } from "@/lib/event";
import { normalizeTeamCode } from "@/lib/validation";
import { affectedRows, getDb, isDuplicateError, type Db } from "./db";
import { assignments, codeReviews, mentorAssignments, profiles, scores, submissions, teamMembers, teams, user } from "./schema";

/** An error whose message is safe to show to the participant. */
export class TeamError extends Error {}

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L

const newCode = () => `HOL-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;
const alreadyInTeam = () => new TeamError("You are already in a team. Leave it first to join another.");

function assertOpen() {
  if (!teamsOpen()) throw new TeamError("Teams are locked because the hackathon has started.");
}

async function membershipOf(userId: string) {
  const [row] = await getDb()
    .select({ teamId: teamMembers.teamId, leaderId: teams.leaderId })
    .from(teamMembers)
    .innerJoin(teams, eq(teams.id, teamMembers.teamId))
    .where(eq(teamMembers.userId, userId))
    .limit(1);
  return row ?? null;
}

/**
 * Takes a seat and adds the member. The conditional update locks the team row,
 * so people joining at the same moment can never push a team past TEAM_MAX.
 */
async function seat(tx: Tx, teamId: string, userId: string) {
  const updated = await tx
    .update(teams)
    .set({ memberCount: sql`${teams.memberCount} + 1` })
    .where(and(eq(teams.id, teamId), lt(teams.memberCount, TEAM_MAX)));
  if (affectedRows(updated) === 0) throw new TeamError(`That team is already full (${TEAM_MAX} members).`);

  try {
    await tx.insert(teamMembers).values({ userId, teamId });
  } catch (error) {
    if (isDuplicateError(error)) throw alreadyInTeam();
    throw error;
  }
}

// Allowed after the start too: a solo participant needs a team to submit and be judged,
// and nobody else can join it once teams are locked.
export async function teamNameTaken(name: string) {
  const [taken] = await getDb()
    .select({ id: teams.id })
    .from(teams)
    .where(sql`lower(${teams.name}) = ${name.toLowerCase()}`)
    .limit(1);
  return Boolean(taken);
}

export async function createTeam(userId: string, name: string, unstopRef?: string) {
  const db = getDb();
  if (await membershipOf(userId)) throw alreadyInTeam();
  if (await teamNameTaken(name)) throw new TeamError("That team name is taken. Try another.");

  const teamId = randomUUID();
  // Retried only if the random code happens to exist already
  for (let attempt = 0; ; attempt++) {
    try {
      await db.transaction(async (tx) => {
        await tx.insert(teams).values({ id: teamId, name, code: newCode(), leaderId: userId, unstopRef });
        await seat(tx, teamId, userId);
      });
      return teamId;
    } catch (error) {
      if (error instanceof TeamError || !isDuplicateError(error)) throw error;
      if (attempt >= 2) throw new TeamError("That team name is taken. Try another.");
    }
  }
}

export async function findTeamByCode(input: string) {
  const code = normalizeTeamCode(input);
  if (!code) return null;
  const [team] = await getDb().select().from(teams).where(eq(teams.code, code)).limit(1);
  return team ?? null;
}

export async function joinByCode(userId: string, code: string) {
  assertOpen();
  const team = await findTeamByCode(code);
  if (!team) throw new TeamError("No team has that code. Check it with your teammate.");
  await getDb().transaction((tx) => seat(tx, team.id, userId));
  return team;
}

/** Removes a member, hands over leadership if needed, and deletes an empty team. */
async function unseat(teamId: string, userId: string) {
  await getDb().transaction(async (tx) => {
    // Update the team first, in the same lock order as seat()
    await tx.update(teams).set({ memberCount: sql`${teams.memberCount} - 1` }).where(eq(teams.id, teamId));

    const removed = await tx
      .delete(teamMembers)
      .where(and(eq(teamMembers.userId, userId), eq(teamMembers.teamId, teamId)));
    if (affectedRows(removed) === 0) throw new TeamError("That person is no longer in the team.");

    // "for update" reads the latest committed rows, not the transaction's snapshot
    const [next] = await tx
      .select({ userId: teamMembers.userId })
      .from(teamMembers)
      .where(eq(teamMembers.teamId, teamId))
      .orderBy(asc(teamMembers.joinedAt))
      .limit(1)
      .for("update");

    if (!next) {
      const slots = await tx.select({ id: assignments.id }).from(assignments).where(eq(assignments.teamId, teamId));
      if (slots.length) await tx.delete(scores).where(inArray(scores.assignmentId, slots.map((s) => s.id)));
      await tx.delete(assignments).where(eq(assignments.teamId, teamId));
      await tx.delete(submissions).where(eq(submissions.teamId, teamId));
      await tx.delete(codeReviews).where(eq(codeReviews.teamId, teamId));
      await tx.delete(mentorAssignments).where(eq(mentorAssignments.teamId, teamId));
      await tx.delete(teams).where(eq(teams.id, teamId));
      return;
    }

    await tx.update(teams).set({ leaderId: next.userId }).where(and(eq(teams.id, teamId), eq(teams.leaderId, userId)));
  });
}

export async function leaveTeam(userId: string) {
  assertOpen();
  const membership = await membershipOf(userId);
  if (!membership) throw new TeamError("You are not in a team.");
  await unseat(membership.teamId, userId);
}

async function requireLeader(userId: string) {
  const membership = await membershipOf(userId);
  if (!membership || membership.leaderId !== userId) throw new TeamError("Only the team leader can do that.");
  return membership;
}

export async function removeMember(leaderId: string, memberId: string) {
  assertOpen();
  if (leaderId === memberId) throw new TeamError("Use “Leave team” to remove yourself.");
  const { teamId } = await requireLeader(leaderId);
  await unseat(teamId, memberId);
}

export async function resetCode(leaderId: string) {
  assertOpen();
  const { teamId } = await requireLeader(leaderId);
  await getDb().update(teams).set({ code: newCode() }).where(eq(teams.id, teamId));
}

export async function getTeamView(userId: string) {
  // One query: my membership row finds the team, then every member of that team
  const mine = alias(teamMembers, "mine");
  const rows = await getDb()
    .select({
      id: teams.id,
      name: teams.name,
      code: teams.code,
      leaderId: teams.leaderId,
      memberId: teamMembers.userId,
      memberName: profiles.fullName,
      email: user.email,
    })
    .from(mine)
    .innerJoin(teams, eq(teams.id, mine.teamId))
    .innerJoin(teamMembers, eq(teamMembers.teamId, mine.teamId))
    .innerJoin(user, eq(user.id, teamMembers.userId))
    .leftJoin(profiles, eq(profiles.userId, teamMembers.userId))
    .where(eq(mine.userId, userId))
    .orderBy(asc(teamMembers.joinedAt));
  if (rows.length === 0) return null;

  const [team] = rows;
  return {
    id: team.id,
    name: team.name,
    code: team.code,
    leaderId: team.leaderId,
    members: rows.map((m) => ({ userId: m.memberId, name: m.memberName ?? m.email, email: m.email })),
  };
}

/** Puts an imported Unstop participant with their Unstop teammates. Best effort. */
export async function joinUnstopTeam(userId: string, teamName: string) {
  const ref = teamName.trim().toLowerCase();
  if (!ref) return;
  const db = getDb();
  const byRef = () => db.select({ id: teams.id }).from(teams).where(eq(teams.unstopRef, ref)).limit(1);

  let [team] = await byRef();
  if (!team) {
    try {
      await createTeam(userId, teamName.trim(), ref);
      return;
    } catch (error) {
      if (!(error instanceof TeamError)) throw error;
      [team] = await byRef(); // a teammate may have created it a moment ago
      if (!team) {
        // The name belongs to a team made on this site, so add a suffix
        await createTeam(userId, `${teamName.trim().slice(0, 48)} (Unstop)`, ref);
        return;
      }
    }
  }
  await db.transaction((tx) => seat(tx, team.id, userId));
}
