import { toCsv } from "@/lib/csv";
import { listParticipants, listUnclaimed } from "@/lib/server/admin";
import { getUser, isAdmin } from "@/lib/server/session";

export async function GET() {
  const user = await getUser();
  if (!user || !isAdmin(user.email)) return new Response("Not found", { status: 404 });

  const [registered, unclaimed] = await Promise.all([listParticipants({ all: true }), listUnclaimed()]);
  const rows = [
    ["Name", "Email", "Phone", "College", "Branch", "Status", "Study year", "Graduation year", "GitHub", "Team", "Team code", "Source", "Registered at"],
    ...registered.map((p) => [
      p.name, p.email, p.phone, p.college, p.branch, p.status, p.studyYear, p.gradYear, p.github, p.team, p.teamCode,
      p.onUnstop ? "Site + Unstop" : "Site", p.registeredAt.toISOString(),
    ]),
    ...unclaimed.map((p) => [p.name, p.email, p.phone, p.college, "", "", "", "", "", p.team, "", "Unstop only", ""]),
  ];

  return new Response("﻿" + toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hackonline-participants.csv"',
      "Cache-Control": "no-store",
    },
  });
}
