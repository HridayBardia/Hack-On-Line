import { describe, expect, it } from "vitest";
import { EVENT_START, REGISTRATION_END, registrationOpen, teamsOpen, TEAM_MAX } from "./event";
import { normalizeTeamCode, safeNext } from "./validation";

describe("registrationOpen", () => {
  const end = Date.parse(REGISTRATION_END);
  it("is open on 30 January, 11:59 PM IST", () => expect(registrationOpen(Date.parse("2027-01-30T23:59:00+05:30"))).toBe(true));
  it("closes at midnight IST after 30 January", () => expect(registrationOpen(end)).toBe(false));
  it("stays closed when hacking starts", () => expect(registrationOpen(Date.parse(EVENT_START))).toBe(false));
});

describe("teamsOpen", () => {
  const start = Date.parse(EVENT_START);
  it("stays open after registration closes", () => expect(teamsOpen(Date.parse(REGISTRATION_END) + 1)).toBe(true));
  it("closes the moment hacking starts", () => expect(teamsOpen(start)).toBe(false));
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
