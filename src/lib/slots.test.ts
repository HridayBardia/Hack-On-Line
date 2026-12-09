import { describe, expect, it } from "vitest";
import { chain, findClashes, overlaps, type SlotLike } from "./slots";

const at = (hhmm: string) => new Date(`2027-02-27T${hhmm}:00+05:30`);
const slot = (teamId: string, jurorEmail: string, start: string, minutes = 15, id?: string): SlotLike => ({ id, teamId, jurorEmail, startsAt: at(start), minutes });

describe("overlaps", () => {
  it("detects shared time", () => expect(overlaps(slot("a", "j", "18:00"), slot("b", "k", "18:10"))).toBe(true));
  it("treats back-to-back slots as separate", () => expect(overlaps(slot("a", "j", "18:00"), slot("b", "j", "18:15"))).toBe(false));
});

describe("chain", () => {
  it("places teams back to back in order", () => {
    const slots = chain(["a", "b", "c"], at("18:00"), 20);
    expect(slots.map((s) => s.teamId)).toEqual(["a", "b", "c"]);
    expect(slots.map((s) => s.startsAt.getTime() - at("18:00").getTime())).toEqual([0, 20 * 60_000, 40 * 60_000]);
  });
});

describe("findClashes", () => {
  it("flags a team on two calls at once", () => {
    const clashes = findClashes(slot("a", "j2", "18:05"), [slot("a", "j1", "18:00")]);
    expect(clashes.map((c) => c.kind)).toEqual(["team"]);
  });

  it("flags a double-booked juror", () => {
    const clashes = findClashes(slot("b", "j1", "18:05"), [slot("a", "j1", "18:00")]);
    expect(clashes.map((c) => c.kind)).toEqual(["juror"]);
  });

  it("allows jurors sharing one call", () => {
    expect(findClashes(slot("a", "j2", "18:00"), [slot("a", "j1", "18:00")])).toEqual([]);
  });

  it("ignores the slot being edited", () => {
    expect(findClashes(slot("a", "j1", "18:05", 15, "x"), [slot("a", "j1", "18:00", 15, "x")])).toEqual([]);
  });

  it("is quiet when nothing overlaps", () => {
    expect(findClashes(slot("b", "j1", "18:15"), [slot("a", "j1", "18:00")])).toEqual([]);
  });
});
