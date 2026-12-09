import { describe, expect, it } from "vitest";
import { EVENT_START, registrationOpen, TEAM_MAX } from "./event";
import { normalizeTeamCode, safeNext } from "./validation";

describe("registrationOpen", () => {
  const start = Date.parse(EVENT_START);
  it("is open before hacking starts", () => expect(registrationOpen(start - 1)).toBe(true));
  it("closes the moment hacking starts", () => expect(registrationOpen(start)).toBe(false));
  it("stays closed afterwards", () => expect(registrationOpen(start + 86_400_000)).toBe(false));
});

describe("team size", () => {
  it("is five", () => expect(TEAM_MAX).toBe(5));
});

describe("normalizeTeamCode", () => {
  it.each(["HOL-AB23CD", "hol-ab23cd", "AB23CD", " ab 23 cd ", "HOLAB23CD"])("accepts %s", (input) => expect(normalizeTeamCode(input)).toBe("HOL-AB23CD"));
  it.each(["", "HOL-AB23", "AB23CDE", "!!!"])("rejects %j", (input) => expect(normalizeTeamCode(input)).toBe(""));
});

describe("safeNext", () => {
  it("keeps same-site paths", () => expect(safeNext("/portal/team")).toBe("/portal/team"));
  it("refuses other sites", () => {
    expect(safeNext("https://evil.example")).toBe("/portal");
    expect(safeNext("//evil.example")).toBe("/portal");
  });
});
