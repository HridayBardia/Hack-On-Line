"use client";

import TeamLanyardRail, { type LanyardMember } from "@/components/common/TeamLanyardRail";
import { TEAM_MAX } from "@/lib/event";

/** A square portrait drawn from initials, in the same style as the website's crew badges. */
function portrait(text: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#101417"/><circle cx="50" cy="50" r="42" fill="none" stroke="${color}" stroke-width="3"/><text x="50" y="52" font-family="system-ui,sans-serif" font-size="32" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const initials = (name: string) =>
  name.trim().split(/\s+/).map((part) => part[0]).filter((c) => /[\p{L}\p{N}]/u.test(c ?? "")).slice(0, 2).join("").toUpperCase() || "?";

/** Your team as hanging badges: one per seat, drag them, click to flip. */
export function CrewRail({
  teamName,
  code,
  members,
  leaderId,
  userId,
}: {
  teamName: string;
  code?: string;
  members: { userId: string; name: string }[];
  leaderId?: string;
  userId: string;
}) {
  const items: LanyardMember[] = Array.from({ length: TEAM_MAX }, (_, i) => {
    const member = members[i];
    if (!member) {
      return {
        id: `open-${i}`,
        name: "Open seat",
        role: "Waiting for a hacker",
        team: teamName,
        image: portrait("+", "#4b565c"),
        tone: 3,
        code,
        scanPhrase: code ? "// share this code" : "// make a team first",
        status: "Open seat",
        bio: code ? `Send them the join link, or share the code ${code}.` : "Create a team or join one from the Team page.",
      };
    }
    const lead = member.userId === leaderId;
    const you = member.userId === userId;
    return {
      id: member.userId,
      name: member.name,
      role: lead ? "Team leader" : "Hacker",
      team: you ? "You" : teamName,
      image: portrait(initials(member.name), lead ? "#27F657" : "#02E2F8"),
      tone: lead ? 1 : 2,
      code,
      scanPhrase: "// hack on-line 2027",
      status: "Registered",
      department: teamName,
      bio: "Building in the 24-hour sprint, 27 to 28 February 2027.",
    };
  });

  return <TeamLanyardRail items={items} className="border-0 bg-transparent" />;
}
