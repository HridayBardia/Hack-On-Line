import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDE_PATH, IDEAS_GUIDE_PATH, TEAM_GUIDE_PATH } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { articleSchema, breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const NAME = "How to form a hackathon team";
const TITLE = "How to Form a Hackathon Team: Roles and Size | Hack On-Line";
const DESCRIPTION =
  "Find teammates, split roles and agree on the plan before the clock starts. A practical guide to building a hackathon team of one to five people.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: TEAM_GUIDE_PATH });

const roles = [
  ["Interface", "Screens, phone layout, the words people read.", "Everything works but nobody can find it."],
  ["Server and data", "API, database, sign-in, deployment.", "The demo only runs on one laptop."],
  ["Core feature", "The model, algorithm or integration that makes the idea special.", "A tidy app that does nothing new."],
  ["Story and testing", "Tries the product as a stranger would, writes the README, records the walkthrough.", "A good build that judges do not understand."],
];

export default function TeamGuidePage() {
  const updated = lastmod[TEAM_GUIDE_PATH].date;
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(TEAM_GUIDE_PATH, TITLE, DESCRIPTION),
          articleSchema(TEAM_GUIDE_PATH, NAME, DESCRIPTION, updated),
          breadcrumbSchema(NAME, TEAM_GUIDE_PATH)
        )}
      />
      <ContentPage
        crumb={NAME}
        updated={updated}
        title={NAME}
        intro="A good hackathon team is small, available for the same hours and clear about who does what. Skill matters less than being able to decide quickly and finish together."
      >
        <h2>How big should a hackathon team be?</h2>
        <p>Two to four people suits most 24-hour projects: enough to split the work and few enough to avoid waiting on each other. At Hack On-Line 2027 a team can have one to five members, who may be from different colleges, and solo builders are welcome.</p>

        <h2>Which roles does the team need?</h2>
        <p>One person can hold two roles. What matters is that every role has a name beside it before you start.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Looks after</th>
                <th scope="col">If nobody does</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(([role, work, risk]) => (
                <tr key={role}>
                  <td><strong>{role}</strong></td>
                  <td>{work}</td>
                  <td>{risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Where do I find teammates?</h2>
        <ul>
          <li>Classmates and lab partners whose working habits you already know.</li>
          <li>Coding, data and design clubs at your college.</li>
          <li>People you have worked with on open source or earlier projects.</li>
          <li>Developer communities. Say what you can do, which track interests you and when you are free.</li>
        </ul>

        <h2>What should you agree on first?</h2>
        <ul>
          <li>The hours each person can really give, converted to India Standard Time.</li>
          <li>One track and the kind of user you want to help.</li>
          <li>The languages and hosting service you will use, so nobody learns a new stack overnight.</li>
          <li>Who makes the final call when you disagree.</li>
          <li>When each person sleeps.</li>
        </ul>
        <p>Talk and plan as much as you like beforehand. Project code must start after kickoff, with no earlier commits in the repository.</p>

        <h2>How do you add teammates on Hack On-Line?</h2>
        <p>
          <Link href="/login">Register</Link>, then create a team in your portal. Share its team code, which a teammate can enter while registering, or send an invitation to their email address. Teams lock when hacking starts.
        </p>

        <h2>Read next</h2>
        <ul>
          <li><Link href={IDEAS_GUIDE_PATH}>Hackathon project ideas for beginners</Link></li>
          <li><Link href={GUIDE_PATH}>How to prepare for a 24-hour virtual hackathon</Link></li>
        </ul>
      </ContentPage>
    </>
  );
}
