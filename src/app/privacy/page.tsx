import type { Metadata } from "next";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { CONTACT_EMAIL } from "@/lib/event";
import { breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const TITLE = "Privacy notice | Hack On-Line 2027";
const DESCRIPTION = "What Hack On-Line collects when you register for the 2027 online hackathon, why we collect it, who can see it, and how to have it removed.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/privacy" });

export default function PrivacyPage() {
  return (
    <>
    <JsonLd data={graph(webPageSchema("/privacy", TITLE, DESCRIPTION), breadcrumbSchema("Privacy notice", "/privacy"))} />
    <ContentPage crumb="Privacy notice" title="Privacy notice" intro="What we collect when you register for Hack On-Line 2027, and what we do with it.">
      <h2>What we collect</h2>
      <p>From Google when you sign in: your name, email address and profile picture.</p>
      <p>From the registration form: your name, phone number, college (optional), whether you are a student, graduate or professional, your year of study and graduation year, and your GitHub profile (optional).</p>
      <p>If you registered on Unstop, we may import the details you gave there for this event.</p>
      <p>We do not send emails. Teammates join with a team code or join link that you share yourself.</p>

      <h2>What we use it for</h2>
      <p>To run the hackathon: managing registrations and teams, judging, announcements about the event, and prizes. We do not sell your details.</p>

      <h2>Who can see it</h2>
      <p>The organisers. Your teammates can see your name and email address. Judges assigned to your team can see your name, your college and the README your team uploads. Mentors assigned to your team can see your name and college. The services that host the site and store the data process it for us.</p>

      <h2>Your project&apos;s code</h2>
      <p>The GitHub repository you submit must be public. To help the judges, we check it with automated tools: our own checks look for committed passwords and keys and for commits made outside the hackathon, and an AI service (through OpenRouter) summarises the code and its quality. Anything that looks like a password or key is removed before code is sent to the AI service. The results are seen only by the organisers and the judges assigned to your team, and they are a guide for the judges, not a score.</p>

      <h2>Cookies</h2>
      <p>Signing in sets a cookie that keeps you logged in.</p>

      <h2>Removing your data</h2>
      <p>Write to {CONTACT_EMAIL} from your registered address to correct or delete your registration.</p>
    </ContentPage>
    </>
  );
}
