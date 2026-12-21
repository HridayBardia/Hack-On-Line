import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  crewPersonSchema,
  eventSchema,
  faqSchema,
  graph,
  pageMetadata,
  partnerSchemas,
  webPageSchema,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" });

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema("/", HOME_TITLE, HOME_DESCRIPTION),
          eventSchema(),
          faqSchema(),
          crewPersonSchema(),
          ...partnerSchemas()
        )}
      />
      <HomeView />
    </>
  );
}
