import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDE_PATH, IDEAS_GUIDE_PATH } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { PRIZE_QUESTIONS, PRIZES_PATH, REWARDS } from "@/lib/rewards";
import { articleSchema, breadcrumbSchema, faqSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const NAME = "Prizes and rewards";
const TITLE = "Prizes up to ₹15,000, Certificate & AI Credits | Hack On-Line";
const DESCRIPTION =
  "Free online hackathon with a prize pool of up to ₹15,000. Every registered participant gets a certificate, AI credits and goodies, plus industry exposure.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PRIZES_PATH });

export default function PrizesPage() {
  const updated = lastmod[PRIZES_PATH].date;
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(PRIZES_PATH, TITLE, DESCRIPTION),
          articleSchema(PRIZES_PATH, "Hack On-Line 2027 prizes and rewards", DESCRIPTION, updated),
          breadcrumbSchema(NAME, PRIZES_PATH),
          faqSchema(PRIZE_QUESTIONS, PRIZES_PATH)
        )}
      />
      <ContentPage
        crumb={NAME}
        updated={updated}
        title="Hack On-Line 2027 prizes and rewards"
        intro="Hack On-Line 2027 is a free 24-hour online hackathon on 27–28 February 2027, with a cash prize pool of up to ₹15,000. Every registered participant gets a certificate, AI credits and goodies from our sponsors, and every project is reviewed by industry experts."
      >
        <h2>What does every participant get?</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Reward</th>
                <th scope="col">Who gets it</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {REWARDS.map((reward) => (
                <tr key={reward.name}>
                  <td><strong>{reward.name}</strong></td>
                  <td>{reward.who}</td>
                  <td>{reward.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Do participants get a certificate?</h2>
        <p>Yes. Every registered participant in Hack On-Line 2027 gets a certificate of participation. It costs nothing: there is no entry fee and no charge for the certificate.</p>

        <h2>What are the AI credits for?</h2>
        <p>Our sponsors give every registered participant AI credits for AI models and tools. Use them to build your project during the 24 hours, and keep using them on your project after the event. AI coding tools are allowed at Hack On-Line, as long as your team builds the project after kickoff and can explain it to the judges.</p>

        <h2>Are there goodies or swag?</h2>
        <p>Yes. Participants get goodies from our sponsors, in addition to the certificate and AI credits.</p>

        <h2>What exposure do participants get?</h2>
        <p>A panel of tech and software industry experts reviews every submitted project across three judging rounds. The top 10 teams present live to the judges in the final round, on February 28, 2027. It is a chance to get feedback on your work and show it to people who build software for a living.</p>

        <h2>What are the cash prizes?</h2>
        <p>Hack On-Line 2027 has a cash prize pool of up to ₹15,000 for the winning teams. Winners are decided by the judges after the live final round on February 28, 2027.</p>

        <h2>How do I qualify?</h2>
        <ol>
          <li><Link href="/login">Register for free</Link> on this website, or on Unstop, by January 30, 2027 (11:59 PM IST).</li>
          <li>Read the problem statements at 8:45 AM IST on February 27, 2027, 15 minutes before hacking starts, and choose one.</li>
          <li>Build from 9:00 AM IST, alone or in a team of up to 5, in one of the five tracks.</li>
          <li>Submit a working project on a live public link before code freeze.</li>
        </ol>
        <p>All prizes and rewards are subject to registration. See the <Link href="/terms">terms and conditions</Link>.</p>

        <h2>Questions about prizes and rewards</h2>
        {PRIZE_QUESTIONS.map((item) => (
          <div key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}

        <h2>Read next</h2>
        <ul>
          <li><Link href={IDEAS_GUIDE_PATH}>Hackathon project ideas for beginners</Link></li>
          <li><Link href={GUIDE_PATH}>How to prepare for a 24-hour virtual hackathon</Link></li>
        </ul>
      </ContentPage>
    </>
  );
}
