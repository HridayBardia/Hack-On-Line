// Keeps src/lib/lastmod.json accurate: a page's date moves only when the files behind it change.
// Runs before every build. Commit the JSON file together with your content changes.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const shared = ["src/lib/event.ts", "src/lib/schedule.ts", "src/lib/tracks.ts"];
const trackPage = ["src/app/tracks/[slug]/page.tsx", "src/lib/trackGuides.ts", "src/lib/trackExtras.ts"];

export const PAGES = {
  "/": [
    ...shared,
    "src/lib/rubric.ts",
    "src/lib/faq.ts",
    "src/lib/crewTejasw.ts",
    ...["Hero", "JourneySection", "TracksSection", "AboutSection", "RulesSection", "FaqSection", "TeamSection"].map(
      (name) => `src/components/sections/${name}.tsx`
    ),
  ],
  "/guides/24-hour-virtual-hackathon": [...shared, "src/lib/rubric.ts", "src/app/guides/24-hour-virtual-hackathon/page.tsx"],
  "/guides/how-to-form-a-hackathon-team": ["src/app/guides/how-to-form-a-hackathon-team/page.tsx"],
  "/guides/hackathon-project-ideas-for-beginners": ["src/app/guides/hackathon-project-ideas-for-beginners/page.tsx"],
  "/hackonline/hackonline/tejasw": ["src/lib/crewTejasw.ts", "src/app/hackonline/hackonline/tejasw/page.tsx"],
  "/privacy": ["src/app/privacy/page.tsx"],
  "/terms": ["src/app/terms/page.tsx"],
  "/prizes": ["src/app/prizes/page.tsx", "src/lib/rewards.ts"],
  ...Object.fromEntries(
    ["agriculture", "healthcare", "space", "crypto-privacy", "clean-green-tech"].map((slug) => [`/tracks/${slug}`, [...shared, ...trackPage]])
  ),
};

const file = "src/lib/lastmod.json";
let saved = {};
try {
  saved = JSON.parse(readFileSync(file, "utf8"));
} catch {}

const today = new Date().toISOString().slice(0, 10);
const next = {};
for (const [page, sources] of Object.entries(PAGES)) {
  const hash = createHash("sha256");
  // Line endings differ between Windows and Linux, so they are ignored
  for (const source of sources) hash.update(readFileSync(source, "utf8").replace(/\r\n/g, "\n"));
  const digest = hash.digest("hex").slice(0, 16);
  next[page] = saved[page]?.hash === digest ? saved[page] : { hash: digest, date: today };
}

if (JSON.stringify(next) !== JSON.stringify(saved)) {
  writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
  console.log("lastmod.json updated; commit it with your changes");
}
