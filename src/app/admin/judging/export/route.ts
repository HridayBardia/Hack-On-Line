import { toCsv } from "@/lib/csv";
import { CRITERIA, roundName } from "@/lib/judging";
import { listAssignments, listSubmissionLinks } from "@/lib/server/judging";
import { getUser, isAdmin } from "@/lib/server/session";

export async function GET() {
  const user = await getUser();
  if (!user || !isAdmin(user.email)) return new Response("Not found", { status: 404 });

  const [assigned, links] = await Promise.all([listAssignments(), listSubmissionLinks()]);
  const rows = [
    ["Team", "Live link", "GitHub repository", "Round", "Juror", "Juror email", "Starts (UTC)", ...CRITERIA.map((c) => `${c.title} (/10)`), "Total (/100)", "Notes"],
    ...assigned.map((a) => [
      a.team, links.get(a.teamId)?.liveUrl, links.get(a.teamId)?.repoUrl, roundName(a.round), a.juror, a.jurorEmail, a.startsAt.toISOString(),
      ...CRITERIA.map((c) => a.criteria?.[c.id]), a.total, a.feedback,
    ]),
  ];

  return new Response("﻿" + toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hackonline-scores.csv"',
      "Cache-Control": "no-store",
    },
  });
}
