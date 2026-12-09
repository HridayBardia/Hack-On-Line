// Judging slot arithmetic, kept free of the database so it can be tested.

export type SlotLike = { id?: string; teamId: string; jurorEmail: string; startsAt: Date; minutes: number };

const end = (slot: SlotLike) => slot.startsAt.getTime() + slot.minutes * 60_000;

/** True when two time windows share any moment. Windows that only touch do not overlap. */
export const overlaps = (a: SlotLike, b: SlotLike) => a.startsAt.getTime() < end(b) && b.startsAt.getTime() < end(a);

/**
 * Back-to-back slots for a list of teams, in the given order.
 * Mirrors what the assignment form promises: slot n starts n * minutes after the first.
 */
export function chain(teamIds: string[], startsAt: Date, minutes: number) {
  return teamIds.map((teamId, position) => ({ teamId, startsAt: new Date(startsAt.getTime() + position * minutes * 60_000), minutes }));
}

export type Clash = { kind: "team" | "juror"; with: SlotLike };

/**
 * Where a proposed slot collides with existing ones: the same team already being
 * judged at that time (it cannot be on two calls), or the same juror double-booked.
 * A call shared by jurors (same team, same start) is the one allowed case.
 */
export function findClashes(proposed: SlotLike, existing: SlotLike[]): Clash[] {
  const clashes: Clash[] = [];
  for (const other of existing) {
    if (other.id && other.id === proposed.id) continue;
    if (!overlaps(proposed, other)) continue;
    const sameCall = other.teamId === proposed.teamId && other.startsAt.getTime() === proposed.startsAt.getTime();
    if (other.teamId === proposed.teamId && !sameCall) clashes.push({ kind: "team", with: other });
    else if (other.jurorEmail === proposed.jurorEmail && other.teamId !== proposed.teamId) clashes.push({ kind: "juror", with: other });
  }
  return clashes;
}
