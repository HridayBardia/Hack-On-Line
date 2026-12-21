// Metadata and structured data for every page. Only state facts that the site itself shows.
import type { Metadata } from "next";
import { TEJASW_CARD } from "@/lib/crewTejasw";
import { CONTACT_EMAIL, EVENT_END, EVENT_START, REGISTRATION_END, SITE_NAME, SITE_URL } from "@/lib/event";
import { FAQS } from "@/lib/faq";
import { PARTNERS } from "@/lib/partners";
import { tracks } from "@/lib/tracks";

// Title stays under 60 characters and the description under 160, so Google shows them in full
export const HOME_TITLE = "Hack On-Line 2027: Free Online Hackathon with Certificate";
export const HOME_DESCRIPTION =
  "Free 24-hour online hackathon on 27–28 Feb 2027 with Unstop, Fueler and UptoSkills. Prizes up to ₹15,000, certificate for all, teams of 1–5. Register free.";

const SHARE_IMAGE = { url: "/og-hack-on-line-2027.png", width: 1200, height: 630, alt: "Hack On-Line 2027: free 24-hour online hackathon, 27–28 February" };

export const absoluteUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    alternates: { canonical: absoluteUrl(path) },
    openGraph: { title, description, url: absoluteUrl(path), siteName: SITE_NAME, locale: "en_US", type: "website", images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const EVENT_ID = `${SITE_URL}/#event`;

const organizationSchema = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo-square.png`,
  email: CONTACT_EMAIL,
};

const websiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "en",
  publisher: { "@id": ORGANIZATION_ID },
};

export const webPageSchema = (path: string, name: string, description: string) => ({
  "@type": "WebPage",
  "@id": `${absoluteUrl(path)}#webpage`,
  url: absoluteUrl(path),
  name,
  description,
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": EVENT_ID },
});

export type BreadcrumbItem = { name: string; path: string };

export function breadcrumbSchema(nameOrTrail: string | BreadcrumbItem[], path?: string) {
  const trail: BreadcrumbItem[] =
    typeof nameOrTrail === "string"
      ? [{ name: "Home", path: "/" }, { name: nameOrTrail, path: path ?? "/" }]
      : nameOrTrail;
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export const faqSchema = (items: { question: string; answer: string }[] = FAQS, path = "/") => ({
  "@type": "FAQPage",
  "@id": `${absoluteUrl(path)}#faq`,
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
});

/** For guide-style pages: says who wrote it and when it last changed */
export const articleSchema = (path: string, headline: string, description: string, dateModified: string) => ({
  "@type": "Article",
  "@id": `${absoluteUrl(path)}#article`,
  headline,
  description,
  dateModified,
  inLanguage: "en",
  image: [`${SITE_URL}${SHARE_IMAGE.url}`],
  author: { "@id": ORGANIZATION_ID },
  publisher: { "@id": ORGANIZATION_ID },
  mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
});

export const eventSchema = () => ({
  "@type": "Event",
  "@id": EVENT_ID,
  name: "Hack On-Line 2027",
  description: HOME_DESCRIPTION,
  startDate: EVENT_START,
  endDate: EVENT_END,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
  location: { "@type": "VirtualLocation", url: `${SITE_URL}/` },
  image: [`${SITE_URL}${SHARE_IMAGE.url}`],
  url: `${SITE_URL}/`,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "INR", url: `${SITE_URL}/login`, availability: "https://schema.org/InStock", validThrough: REGISTRATION_END },
  organizer: { "@id": ORGANIZATION_ID },
  // Partners support the event with products, perks and outreach, so they are listed as contributors
  contributor: PARTNERS.map((partner) => ({ "@id": partnerId(partner.id) })),
  keywords: [
    "online hackathon 2027",
    "free online hackathon India",
    "online hackathon with certificate",
    "student hackathon February 2027",
    "hackathon on Unstop",
    "hackathon with internship opportunities",
    "hackathon with AI assessment and AI interview",
    "proof of work hackathon",
    "24-hour hackathon",
    ...tracks.map((track) => `${track.name} hackathon`),
    "hackathon prize pool",
    "hackathon AI credits",
    "hackathon goodies",
  ].join(", "),
});

const partnerId = (id: string) => `${SITE_URL}/#partner-${id}`;

/** The event's partners. They match the Partners section on the home page. */
export const partnerSchemas = () =>
  PARTNERS.map((partner) => ({
    "@type": "Organization",
    "@id": partnerId(partner.id),
    name: partner.name,
    url: partner.url,
    logo: `${SITE_URL}${partner.logo}`,
    description: partner.about,
  }));

/** Matches the crew card on the home page; add nothing here that the card does not show */
export const crewPersonSchema = () => ({
  "@type": "Person",
  "@id": `${TEJASW_CARD.portfolio}#person`,
  name: TEJASW_CARD.name,
  description: TEJASW_CARD.bio,
  url: TEJASW_CARD.portfolio,
  image: `${SITE_URL}${TEJASW_CARD.image}`,
  jobTitle: "SDE 2",
  worksFor: { "@type": "Organization", name: "CadetX" },
  affiliation: { "@type": "CollegeOrUniversity", name: "Jain University" },
  memberOf: { "@type": "Organization", name: "DATA.AI Club" },
  knowsAbout: TEJASW_CARD.tags,
  sameAs: [TEJASW_CARD.github, TEJASW_CARD.linkedin],
});

/** The organization and website are included on every page, so references to them resolve */
export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": [organizationSchema, websiteSchema, ...nodes] });
