import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { CONTACT_EMAIL } from "@/lib/event";
import { breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const TITLE = "Terms and conditions | Hack On-Line 2027";
const DESCRIPTION = "The terms for taking part in Hack On-Line 2027: eligibility, teams, submission rules, judging, intellectual property, and prizes and rewards.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/terms" });

export default function TermsPage() {
  return (
    <>
    <JsonLd data={graph(webPageSchema("/terms", TITLE, DESCRIPTION), breadcrumbSchema("Terms and conditions", "/terms"))} />
    <ContentPage crumb="Terms and conditions" title="Terms and conditions" intro="The terms for taking part in Hack On-Line 2027. By registering, you agree to them.">
      <h2>Eligibility and registration</h2>
      <p>Hack On-Line 2027 is free to enter and open to students, professionals and independent developers worldwide. Register on this website or on Unstop. Registration closes on January 30, 2027 at 11:59 PM IST. Registered participants can form and change teams until hacking starts at 9:00 AM IST on February 27, 2027.</p>

      <h2>Teams</h2>
      <p>Teams have 1 to 5 members. Solo participants are welcome, and teammates can be from different colleges.</p>

      <h2>Submission rules</h2>
      <p>Problem statements are released at 8:45 AM IST on February 27, 2027, 15 minutes before hacking starts at 9:00 AM IST. All project code must be written during the event: commits must be timestamped after 9:00 AM IST on February 27, 2027. Each project needs a live public deployment URL; localhost demos are disqualified. Each team also submits an unedited 2-minute screencast showing the live product and its code. AI coding tools are allowed, but your team must be able to explain the project to the judges.</p>

      <h2>Judging</h2>
      <p>Projects are judged by a panel of tech and software industry experts over three rounds. The top 10 teams present live in the final round. The judges&apos; decisions are final.</p>

      <h2>Intellectual property</h2>
      <p>You keep 100% of the intellectual property in what you build. Neither Hack On-Line nor any sponsor claims ownership of, or a licence to, your code.</p>

      <h2>Prizes and rewards</h2>
      <p>All prizes and rewards, including the cash prize pool, certificates, AI credits and goodies, are subject to registration. Only participants who have completed their registration on this website or on Unstop are eligible to receive them.</p>
      <p>See <Link href="/prizes">prizes and rewards</Link> for what participants get. The cash prize pool is up to ₹15,000 in total for the winning teams. Rewards provided by sponsors are subject to their availability.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: write to {CONTACT_EMAIL}.</p>
    </ContentPage>
    </>
  );
}
