import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { absoluteUrl } from "@/lib/seo";
import { PRIZES_PATH } from "@/lib/rewards";
import { tracks } from "@/lib/tracks";

export const dynamic = "force-static";

// Only published, indexable, canonical pages belong here. Leave out drafts, noindex pages and redirects.
export default function sitemap(): MetadataRoute.Sitemap {
  const dates: Record<string, { date: string } | undefined> = lastmod;
  return ["/", ...GUIDES.map((guide) => guide.path), "/hackonline/hackonline/tejasw", PRIZES_PATH, "/privacy", "/terms", ...tracks.map((track) => `/tracks/${track.slug}`)].map((path) => ({
    url: absoluteUrl(path),
    lastModified: dates[path]?.date,
  }));
}
