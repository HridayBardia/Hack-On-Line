import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDE_PATH } from "@/lib/guide";
import { breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";
import { trackGuides } from "@/lib/trackGuides";
import { tracks } from "@/lib/tracks";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.map((track) => ({ slug: track.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = trackGuides[slug];
  if (!guide) return {};
  return pageMetadata({ title: guide.seoTitle, description: guide.description, path: `/tracks/${slug}` });
}

export default async function TrackPage({ params }: Props) {
  const { slug } = await params;
  const track = tracks.find((item) => item.slug === slug);
  const guide = trackGuides[slug];
  if (!track || !guide) notFound();
  const path = `/tracks/${slug}`;
  const crumb = `${track.name} track`;

  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(path, guide.seoTitle, guide.description),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tracks", path: "/#tracks" },
            { name: crumb, path },
          ])
        )}
      />
      <ContentPage crumb={crumb} title={guide.h1} intro={guide.intro}>
        <h2>What this track covers</h2>
        <p>{track.summary}</p>

        <h2>Areas to build in</h2>
        <ul>
          {track.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>Example project ideas</h2>
        <ul>
          {track.ideas.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>These are examples, not the problem statement. Statements are released on 27 February 2027 at 8:45 AM IST.</p>

        <h2>Scoping a 24-hour build</h2>
        {guide.scope.map((text) => (
          <p key={text}>{text}</p>
        ))}

        <h2>Common mistakes</h2>
        <ul>
          {guide.pitfalls.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>Data and documentation to explore</h2>
        <ul>
          {guide.resources.map((item) => (
            <li key={item.url}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a>: {item.use}
            </li>
          ))}
        </ul>
        <p>These are independent services, not sponsors. Read each one&apos;s license and usage terms before you build on it.</p>

        <h2>Before the sprint</h2>
        <p>
          Read the <Link href={GUIDE_PATH}>24-hour virtual hackathon guide</Link> for the schedule, judging weights and a preparation checklist.
        </p>

        <h2>Other tracks</h2>
        <ul>
          {tracks
            .filter((other) => other.slug !== slug)
            .map((other) => (
              <li key={other.slug}>
                <Link href={`/tracks/${other.slug}`}>{other.name} hackathon track</Link>: {other.title}
              </li>
            ))}
        </ul>
      </ContentPage>
    </>
  );
}
