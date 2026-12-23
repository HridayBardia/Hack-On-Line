import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDE_PATH, IDEAS_GUIDE_PATH, TEAM_GUIDE_PATH } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { evaluationCriteria } from "@/lib/rubric";
import { STAGES, formatDay, formatTime } from "@/lib/schedule";
import { articleSchema, breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";
import { tracks } from "@/lib/tracks";

const TITLE = "How to Prepare for a 24-Hour Hackathon | Hack On-Line";
const DESCRIPTION =
  "How to prepare for a 24-hour online hackathon: an hour-by-hour plan, a setup checklist, and the Hack On-Line 2027 schedule, rules and judging weights.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: GUIDE_PATH });

const plan = [
  ["8:45 AM to 9 AM", "The problem statements come out. Read them with your team and choose one. No project code yet."],
  ["9 AM to 11 AM", "Write down what the finished demo will show. Create the repository and deploy an empty app to its public link."],
  ["11 AM to 6 PM", "Build one complete path from input to result. By the first judging round it should run on the public link, even if it looks plain."],
  ["6 PM to 2 AM", "Act on what you learned in round 1. Add the second most important feature and handle the obvious errors."],
  ["2 AM to 8 AM", "Take turns sleeping. Stop adding features, fix what breaks and test on a phone. Be ready for round 2 at 8 AM."],
  ["8 AM to 9 AM", "Record the 2-minute walkthrough, check the public link in a private window and submit before the code freeze."],
];

export default function GuidePage() {
  const updated = lastmod[GUIDE_PATH].date;
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(GUIDE_PATH, TITLE, DESCRIPTION),
          articleSchema(GUIDE_PATH, "How to prepare for a 24-hour virtual hackathon", DESCRIPTION, updated),
          breadcrumbSchema("24-hour hackathon guide", GUIDE_PATH)
        )}
      />
      <ContentPage
        crumb="24-hour hackathon guide"
        updated={updated}
        title="How to prepare for a 24-hour virtual hackathon"
        intro="A day is enough to ship one working idea, if the setup is done before the clock starts. This guide uses the Hack On-Line 2027 schedule and rules, and the advice carries over to other online hackathons."
      >
        <h2>Hack On-Line 2027 schedule</h2>
        <p>All times are India Standard Time (IST, UTC+5:30).</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">What happens</th>
              </tr>
            </thead>
            <tbody>
              {STAGES.map((stage) => (
                <tr key={stage.id}>
                  <td>{formatDay(Date.parse(stage.at))}, {formatTime(Date.parse(stage.at))}</td>
                  <td><strong>{stage.name}.</strong> {stage.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>What to set up beforehand</h2>
        <p>Preparing your tools and your knowledge is fine. Project code is not: the repository must have no commits from before 9:00 AM IST on 27 February.</p>
        <ul>
          <li>Accounts for code hosting and a public deployment service, with a test deployment done once.</li>
          <li>A team of 1 to 5 with clear roles: who owns the interface, the server, the data and the walkthrough.</li>
          <li>A way to talk and a shared task list.</li>
          <li>Your time zone worked out against IST, with sleep planned around it.</li>
          <li>A short list of datasets and libraries for your track, with licenses checked.</li>
        </ul>

        <h2>An hour-by-hour plan</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">IST</th>
                <th scope="col">Goal</th>
              </tr>
            </thead>
            <tbody>
              {plan.map(([when, goal]) => (
                <tr key={when}>
                  <td>{when}</td>
                  <td>{goal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>How projects are judged</h2>
        <ul>
          {evaluationCriteria.map((item) => (
            <li key={item.title}>
              <strong>{item.title} ({item.percentage}).</strong> {item.summary}
            </li>
          ))}
        </ul>

        <h2>Submission requirements</h2>
        <ul>
          <li>A repository whose commits all start after kickoff.</li>
          <li>A live public link. Projects that only run on your own computer are not accepted.</li>
          <li>An unedited 2-minute screen recording showing the product and how the code is put together.</li>
        </ul>
        <p>Your team keeps all rights to what it builds. Entry is free.</p>

        <h2>Still need a team or an idea?</h2>
        <ul>
          <li><Link href={TEAM_GUIDE_PATH}>How to form a hackathon team</Link></li>
          <li><Link href={IDEAS_GUIDE_PATH}>Hackathon project ideas for beginners</Link></li>
        </ul>

        <h2>Choose a track</h2>
        <ul>
          {tracks.map((track) => (
            <li key={track.slug}>
              <Link href={`/tracks/${track.slug}`}>{track.name} hackathon track</Link>: {track.title}
            </li>
          ))}
        </ul>
      </ContentPage>
    </>
  );
}
