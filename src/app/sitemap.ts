import type { MetadataRoute } from "next";
import { GUIDE_PATH } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { absoluteUrl } from "@/lib/seo";
import { tracks } from "@/lib/tracks";

export const dynamic = "force-static";

// Only published, indexable, canonical pages belong here. Leave out drafts, noindex pages and redirects.
export default function sitemap(): MetadataRoute.Sitemap {
  const dates: Record<string, { date: string } | undefined> = lastmod;
  return ["/", GUIDE_PATH, "/hackonline/hackonline/tejasw", ...tracks.map((track) => `/tracks/${track.slug}`)].map((path) => ({
    url: absoluteUrl(path),
    lastModified: dates[path]?.date,
  }));
}
