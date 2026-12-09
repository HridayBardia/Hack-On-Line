import "server-only";
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { and, asc, eq, inArray, isNull, lt, sql } from "drizzle-orm";
import { registrationOpen, TEAM_MAX } from "@/lib/event";
import { normalizeTeamCode } from "@/lib/validation";
import { affectedRows, getDb, isDuplicateError, type Db } from "./db";
import { assignments, mentorAssignments, profiles, scores, submissions, teamInvites, teamMembers, teams, user } from "./schema";

/** An error whose message is safe to show to the participant. */
export class TeamError extends Error {}

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const INVITE_DAYS = 7;
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L

const newCode = () => `HOL-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const alreadyInTeam = () => new TeamError("You are already in a team. Leave it first to join another.");

function assertOpen() {
  if (!registrationOpen()) throw new TeamError("Teams are locked because the hackathon has started.");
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
export async function createTeam(userId: string, name: string, unstopRef?: string) {
  const db = getDb();
  if (await membershipOf(userId)) throw alreadyInTeam();

  const [taken] = await db
    .select({ id: teams.id })
    .from(teams)
    .where(sql`lower(${teams.name}) = ${name.toLowerCase()}`)
    .limit(1);
  if (taken) throw new TeamError("That team name is taken. Try another.");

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
      await tx.delete(teamInvites).where(eq(teamInvites.teamId, teamId));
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

/** Creates (or renews) an invite. The raw token only ever goes into the email. */
export async function createInvite(userId: string, email: string) {
  assertOpen();
  const db = getDb();
  const membership = await membershipOf(userId);
  if (!membership) throw new TeamError("Create or join a team before inviting people.");

  const [team] = await db.select().from(teams).where(eq(teams.id, membership.teamId)).limit(1);
  if (team.memberCount >= TEAM_MAX) throw new TeamError(`Your team is already full (${TEAM_MAX} members).`);

  const [invitee] = await db
    .select({ teamId: teamMembers.teamId })
    .from(user)
    .innerJoin(teamMembers, eq(teamMembers.userId, user.id))
    .where(eq(user.email, email))
    .limit(1);
  if (invitee?.teamId === team.id) throw new TeamError("They are already in your team.");

  const token = randomBytes(32).toString("base64url");
  const fresh = {
    tokenHash: hashToken(token),
    invitedBy: userId,
    expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
    acceptedAt: null,
  };
  await db
    .insert(teamInvites)
    .values({ id: randomUUID(), teamId: team.id, email, ...fresh })
    .onDuplicateKeyUpdate({ set: fresh });

  return { token, team };
}

export async function revokeInvite(userId: string, inviteId: string) {
  const membership = await membershipOf(userId);
  if (!membership) throw new TeamError("You are not in a team.");
  await getDb()
    .delete(teamInvites)
    .where(and(eq(teamInvites.id, inviteId), eq(teamInvites.teamId, membership.teamId)));
}

export async function findInvite(token: string) {
  const [row] = await getDb()
    .select({
      id: teamInvites.id,
      email: teamInvites.email,
      expiresAt: teamInvites.expiresAt,
      acceptedAt: teamInvites.acceptedAt,
      teamId: teams.id,
      teamName: teams.name,
      memberCount: teams.memberCount,
    })
    .from(teamInvites)
    .innerJoin(teams, eq(teams.id, teamInvites.teamId))
    .where(eq(teamInvites.tokenHash, hashToken(token)))
    .limit(1);
  return row ?? null;
}

export async function acceptInvite(current: { id: string; email: string }, token: string) {
  assertOpen();
  const invite = await findInvite(token);
  if (!invite || invite.acceptedAt || invite.expiresAt.getTime() < Date.now()) {
    throw new TeamError("This invite has expired or was already used.");
  }
  if (invite.email !== current.email) throw new TeamError("This invite was sent to a different email address.");

  await getDb().transaction(async (tx) => {
    const claimed = await tx
      .update(teamInvites)
      .set({ acceptedAt: new Date() })
      .where(and(eq(teamInvites.id, invite.id), isNull(teamInvites.acceptedAt)));
    if (affectedRows(claimed) === 0) throw new TeamError("This invite has expired or was already used.");
    await seat(tx, invite.teamId, current.id);
  });
}

export async function getTeamView(userId: string) {
  const db = getDb();
  const membership = await membershipOf(userId);
  if (!membership) return null;

  const [[team], members, invites] = await Promise.all([
    db.select().from(teams).where(eq(teams.id, membership.teamId)).limit(1),
    db
      .select({ userId: teamMembers.userId, name: profiles.fullName, email: user.email })
      .from(teamMembers)
      .innerJoin(user, eq(user.id, teamMembers.userId))
      .leftJoin(profiles, eq(profiles.userId, teamMembers.userId))
      .where(eq(teamMembers.teamId, membership.teamId))
      .orderBy(asc(teamMembers.joinedAt)),
    db
      .select({ id: teamInvites.id, email: teamInvites.email, expiresAt: teamInvites.expiresAt })
      .from(teamInvites)
      .where(and(eq(teamInvites.teamId, membership.teamId), isNull(teamInvites.acceptedAt)))
      .orderBy(asc(teamInvites.createdAt)),
  ]);

  const now = Date.now();
  return {
    id: team.id,
    name: team.name,
    code: team.code,
    leaderId: team.leaderId,
    members: members.map((m) => ({ ...m, name: m.name ?? m.email })),
    invites: invites.map((i) => ({ id: i.id, email: i.email, expired: i.expiresAt.getTime() < now })),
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
