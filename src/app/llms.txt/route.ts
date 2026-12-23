import { CONTACT_EMAIL, SITE_URL } from "@/lib/event";
import { FAQS } from "@/lib/faq";
import { GUIDES } from "@/lib/guide";
import { PARTNERS } from "@/lib/partners";
import { PRIZES_PATH, REWARDS } from "@/lib/rewards";
import { evaluationCriteria } from "@/lib/rubric";
import { STAGES, formatDay, formatTime } from "@/lib/schedule";
import { tracks } from "@/lib/tracks";

// A plain-text summary for AI assistants, built from the same data as the pages so it cannot drift.
export const dynamic = "force-static";

export function GET() {
  const text = [
    "# Hack On-Line 2027",
    "",
    "> Free 24-hour online hackathon, 27 to 28 February 2027 (9:00 AM to 9:00 AM IST). Register free by 30 January 2027 (11:59 PM IST). Problem statements come out at 8:45 AM IST on 27 February 2027, 15 minutes before hacking starts at 9:00 AM. Teams of 1 to 5, five tracks, open worldwide. Prize pool up to ₹15,000; every registered participant gets a certificate, AI credits and goodies. Partners: Unstop (hosting and outreach), Fueler (proof of work), UptoSkills (platform and community) and Eventopia (media).",
    "",
    "## Pages",
    `- [Event page](${SITE_URL}/): overview, schedule, tracks, judging, rules and questions`,
    ...GUIDES.map((guide) => `- [${guide.name}](${SITE_URL}${guide.path}): ${guide.summary}`),
    ...tracks.map((track) => `- [${track.name} track](${SITE_URL}/tracks/${track.slug}): ${track.title}`),
    `- [Prizes and rewards](${SITE_URL}${PRIZES_PATH}): prizes up to ₹15,000, plus a certificate, AI credits and goodies for every registered participant`,
    `- [Terms and conditions](${SITE_URL}/terms)`,
    `- [Register or log in](${SITE_URL}/login)`,
    "",
    "## Prizes and rewards",
    ...REWARDS.map((reward) => `- ${reward.name} (${reward.who}): ${reward.detail}`),
    "- All prizes and rewards are subject to registration.",
    "",
    "## Partners",
    ...PARTNERS.map((partner) => `- [${partner.name}](${partner.url}), ${partner.role}: ${partner.gives.join("; ")}.`),
    "- Partner perks are provided by each partner and stay subject to that partner's own terms.",
    "",
    "## Schedule (India Standard Time, UTC+5:30)",
    ...STAGES.map((stage) => `- ${formatDay(Date.parse(stage.at))}, ${formatTime(Date.parse(stage.at))}: ${stage.name}. ${stage.detail}`),
    "",
    "## Judging weights",
    ...evaluationCriteria.map((item) => `- ${item.title}: ${item.percentage}. ${item.summary}`),
    "",
    "## Questions and answers",
    ...FAQS.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Contact",
    CONTACT_EMAIL,
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
