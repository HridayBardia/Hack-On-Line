import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDE_PATH, IDEAS_GUIDE_PATH, TEAM_GUIDE_PATH } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { articleSchema, breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const NAME = "Hackathon project ideas for beginners";
const TITLE = "10 Beginner Hackathon Project Ideas | Hack On-Line";
const DESCRIPTION =
  "Ten small hackathon project ideas a first-time team can finish in a day, each with the core feature to build first and what to leave out.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: IDEAS_GUIDE_PATH });

const ideas = [
  { track: "agriculture", name: "Water-today reminder", build: "Read a weather forecast for one location and say whether one crop needs watering, with the reason.", skip: "Accounts and many crops." },
  { track: "agriculture", name: "Market price notebook", build: "Let growers record the prices they were offered and show the change over a few weeks.", skip: "Live market feeds." },
  { track: "healthcare", name: "Medicine timetable", build: "Turn a typed list of medicines and times into a clear daily checklist that a family member can read.", skip: "Dosage advice of any kind." },
  { track: "healthcare", name: "Clinic queue board", build: "Patients take a token on their phone and see how many people are ahead.", skip: "Medical records." },
  { track: "space", name: "Satellite pass alert", build: "Show when a chosen satellite next passes over the user's city.", skip: "Writing your own orbit maths." },
  { track: "space", name: "Before-and-after viewer", build: "Compare two satellite images of one area with a slider and a short note on what changed.", skip: "Automatic change detection." },
  { track: "crypto-privacy", name: "What this form asks for", build: "Paste a list of fields and mark which ones a service probably does not need, with plain reasons.", skip: "Browser extensions." },
  { track: "crypto-privacy", name: "Client-side secret note", build: "Encrypt a note in the browser with a standard library and share a link that holds the key after the # sign.", skip: "Your own encryption scheme." },
  { track: "clean-green-tech", name: "Best hour to run it", build: "Use grid carbon forecasts to suggest when to run a washing machine or charge a device.", skip: "Controlling real appliances." },
  { track: "clean-green-tech", name: "Waste pickup map", build: "Residents mark full bins on a map and a collector sees them in a sensible order.", skip: "Route optimisation research." },
];

export default function IdeasGuidePage() {
  const updated = lastmod[IDEAS_GUIDE_PATH].date;
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(IDEAS_GUIDE_PATH, TITLE, DESCRIPTION),
          articleSchema(IDEAS_GUIDE_PATH, NAME, DESCRIPTION, updated),
          breadcrumbSchema(NAME, IDEAS_GUIDE_PATH)
        )}
      />
      <ContentPage
        crumb={NAME}
        updated={updated}
        title={NAME}
        intro="The best first hackathon project does one thing for one kind of person and works when a stranger opens the link. These ten are small enough to finish in a day."
      >
        <p>They are practice ideas, not problem statements. Official problem statements for Hack On-Line 2027 come out at 8:45 AM IST on 27 February, 15 minutes before hacking starts.</p>

        <h2>What makes a good beginner project?</h2>
        <ul>
          <li>You can describe it in one sentence without the word platform.</li>
          <li>The main feature works with sample data, so a slow or missing API cannot stop your demo.</li>
          <li>A person can try it in under a minute without creating an account.</li>
          <li>Someone on the team has used each main tool before.</li>
        </ul>

        {ideas.map((idea, i) => (
          <section key={idea.name}>
            <h2>{i + 1}. {idea.name}</h2>
            <p><strong>Build first:</strong> {idea.build}</p>
            <p><strong>Leave out:</strong> {idea.skip}</p>
            <p>
              Fits the <Link href={`/tracks/${idea.track}`}>{idea.track.replaceAll("-", " ")} track</Link>.
            </p>
          </section>
        ))}

        <h2>How do you make a simple idea stand out?</h2>
        <p>Handle the awkward cases: no network, an empty list, a wrong entry. Deploy in the first two hours, then improve what is already live. Finish by explaining who it is for and what you would build next.</p>

        <h2>Read next</h2>
        <ul>
          <li><Link href={TEAM_GUIDE_PATH}>How to form a hackathon team</Link></li>
          <li><Link href={GUIDE_PATH}>How to prepare for a 24-hour virtual hackathon</Link></li>
        </ul>
      </ContentPage>
    </>
  );
}
