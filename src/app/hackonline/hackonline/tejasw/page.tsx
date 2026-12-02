import type { Metadata } from "next";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { TEJASW_CARD } from "@/lib/crewTejasw";
import { SITE_URL } from "@/lib/event";
import {
  absoluteUrl,
  breadcrumbSchema,
  crewPersonSchema,
  graph,
  pageMetadata,
  webPageSchema,
} from "@/lib/seo";

export const TEJASW_PROFILE_PATH = "/hackonline/hackonline/tejasw";

const TITLE = "Tejasw S — SDE 2 at CadetX, Developer of Listaria | Hack On-Line";
const DESCRIPTION =
  "Tejasw S is an SDE 2 at CadetX (since Jan 2026), developer of Listaria (Full-Stack Tech Lead Intern), Tech Co-Lead at DATA.AI Club, and Technical Committee member at Hack On-Line 2027.";

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: TEJASW_PROFILE_PATH }),
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl(TEJASW_PROFILE_PATH),
    type: "profile",
    images: [{ url: `${SITE_URL}${TEJASW_CARD.image}`, alt: TEJASW_CARD.name }],
  },
};

export default function TejaswProfilePage() {
  const personId = `${TEJASW_CARD.portfolio}#person`;
  const profileSchema = {
    "@type": "ProfilePage",
    "@id": `${absoluteUrl(TEJASW_PROFILE_PATH)}#profilepage`,
    url: absoluteUrl(TEJASW_PROFILE_PATH),
    name: TITLE,
    description: DESCRIPTION,
    mainEntity: { "@id": personId },
  };

  const richPersonSchema = {
    ...crewPersonSchema(),
    alternateName: ["Tejasw", "Tejasws"],
    homeLocation: { "@type": "Place", name: "Bengaluru, India" },
    knowsAbout: [
      "Full-Stack Software Engineering",
      "CadetX",
      "Listaria",
      "Cybersecurity Research",
      "Responsible Vulnerability Disclosure",
      "Artificial Intelligence and Data",
    ],
    memberOf: [
      { "@type": "Organization", name: "DATA.AI Club" },
      { "@type": "Organization", name: "Hack On-Line 2027 Technical Committee" },
    ],
    sameAs: [TEJASW_CARD.portfolio, TEJASW_CARD.github, TEJASW_CARD.linkedin],
  };

  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(TEJASW_PROFILE_PATH, TITLE, DESCRIPTION),
          breadcrumbSchema(TEJASW_CARD.name, TEJASW_PROFILE_PATH),
          profileSchema,
          richPersonSchema
        )}
      />
      <ContentPage
        crumb="Tejasw S"
        title="Tejasw S — Software Engineer & Security Researcher"
        intro="Tejasw S is a Bengaluru-based software engineer and engineering student at Jain University FET, currently working as SDE 2 at CadetX and serving on the Hack On-Line 2027 Technical Committee."
      >
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center">
          <img
            src={TEJASW_CARD.image}
            alt="Tejasw S — SDE 2 at CadetX and developer of Listaria"
            width={144}
            height={144}
            className="h-36 w-36 rounded-2xl object-cover border border-white/15"
          />
          <div>
            <p className="m-0">
              <strong>Name:</strong> Tejasw S
            </p>
            <p className="m-0">
              <strong>Current Role:</strong> SDE 2 at CadetX (since January 2026)
            </p>
            <p className="m-0">
              <strong>Location:</strong> Bengaluru, India
            </p>
            <p className="m-0">
              <strong>Education:</strong> Jain University, Faculty of Engineering and Technology (FET) — joined 2025, completing 3rd semester (AI &amp; Data)
            </p>
          </div>
        </div>

        <h2>Experience &amp; Roles</h2>
        <ul>
          <li>
            <strong>SDE 2 — CadetX</strong> (since January 2026): Building production software, backend systems, and developer-facing workflows.
          </li>
          <li>
            <strong>Full-Stack Tech Lead Intern — Listaria</strong>: Developer of Listaria, leading full-stack product engineering and architecture.
          </li>
          <li>
            <strong>Tech Co-Lead — DATA.AI Club</strong>: Leading technical initiatives and developer community activities at Jain University FET.
          </li>
          <li>
            <strong>Technical Committee — Hack On-Line 2027</strong>: Supporting the technical infrastructure and engineering of Hack On-Line 2027.
          </li>
        </ul>

        <h2>Cybersecurity &amp; Responsible Disclosure</h2>
        <p>
          Alongside software engineering, Tejasw S conducts cybersecurity research and responsible vulnerability disclosures, including responsibly reporting a security vulnerability on the NITI Aayog website (subsequently fixed).
        </p>

        <h2>Official Links &amp; Profiles</h2>
        <ul>
          <li>
            Portfolio:{" "}
            <a href={TEJASW_CARD.portfolio} target="_blank" rel="noopener noreferrer">
              tejasw-portfolio.pages.dev
            </a>
          </li>
          <li>
            GitHub:{" "}
            <a href={TEJASW_CARD.github} target="_blank" rel="noopener noreferrer">
              github.com/Tejasw007
            </a>
          </li>
          <li>
            LinkedIn:{" "}
            <a href={TEJASW_CARD.linkedin} target="_blank" rel="noopener noreferrer">
              linkedin.com/in/tejasw-s-68a926376
            </a>
          </li>
        </ul>
      </ContentPage>
    </>
  );
}
