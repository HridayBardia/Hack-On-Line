import { describe, expect, it } from "vitest";
import { EVENT_END, EVENT_START, REGISTRATION_END, registrationOpen, submissionsOpen, teamsOpen, TEAM_MAX } from "./event";
import { liveUrlSchema, normalizeTeamCode, repoUrlSchema, safeNext } from "./validation";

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

describe("submissionsOpen", () => {
  const start = Date.parse(EVENT_START);
  const end = Date.parse(EVENT_END);
  it("is closed before hacking starts", () => expect(submissionsOpen(start - 1)).toBe(false));
  it("opens the moment hacking starts", () => expect(submissionsOpen(start)).toBe(true));
  it("is open during the hackathon", () => expect(submissionsOpen(end - 1)).toBe(true));
  it("closes at code freeze", () => expect(submissionsOpen(end)).toBe(false));
});

describe("liveUrlSchema", () => {
  it.each(["https://my-app.vercel.app", "my-app.fly.dev", "http://demo.example.com/path"])("accepts %s", (input) => expect(liveUrlSchema.safeParse(input).success).toBe(true));
  it("adds https when missing", () => expect(liveUrlSchema.parse("my-app.vercel.app")).toBe("https://my-app.vercel.app"));
  it.each(["", "http://localhost:3000", "https://127.0.0.1:8080", "http://192.168.1.5", "ftp://files.example.com", "javascript:alert(1)", "not a link"])("rejects %j", (input) =>
    expect(liveUrlSchema.safeParse(input).success).toBe(false));
});

describe("repoUrlSchema", () => {
  it.each(["https://github.com/team/project", "github.com/team/project", "https://github.com/team/project.git", "team/project/"])("accepts %s", (input) =>
    expect(repoUrlSchema.parse(input)).toBe(input.includes("project") ? "https://github.com/team/project" : ""));
  it.each(["", "https://gitlab.com/team/project", "https://github.com/team", "https://github.com/team/project/tree/main"])("rejects %j", (input) =>
    expect(repoUrlSchema.safeParse(input).success).toBe(false));
});