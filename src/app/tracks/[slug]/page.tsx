import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/seo/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES } from "@/lib/guide";
import lastmod from "@/lib/lastmod.json";
import { evaluationCriteria } from "@/lib/rubric";
import { breadcrumbSchema, faqSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";
import { trackExtras } from "@/lib/trackExtras";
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
  const extra = trackExtras[slug];
  if (!track || !guide || !extra) notFound();
  const subject = track.name.toLowerCase();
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
          ]),
          faqSchema(extra.questions, path)
        )}
      />
      <ContentPage crumb={crumb} parent={{ name: "Tracks", path: "/#tracks" }} title={guide.h1} intro={guide.intro} updated={(lastmod as Record<string, { date: string } | undefined>)[path]?.date}>
        <h2>What does the {subject} track cover?</h2>
        <p>{track.summary}</p>

        <h2>Where to build in {subject}</h2>
        <ul>
          {track.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>{track.name} hackathon project ideas</h2>
        <ul>
          {track.ideas.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>These are examples, not the problem statement. Problem statements come out at 8:45 AM IST on 27 February 2027, 15 minutes before hacking starts. You start building at 9:00 AM.</p>

        <h2>How to scope a {subject} project in 24 hours</h2>
        {guide.scope.map((text) => (
          <p key={text}>{text}</p>
        ))}

        <h2>Mistakes to avoid in {subject} projects</h2>
        <ul>
          {guide.pitfalls.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>Free {subject} data and documentation</h2>
        <ul>
          {guide.resources.map((item) => (
            <li key={item.url}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a>: {item.use}
            </li>
          ))}
        </ul>
        <p>These are independent services, not sponsors. Read each one&apos;s license and usage terms before you build on it.</p>

        <h2>What a strong {subject} project shows</h2>
        <p>The judging weights are the same in every track. Here is what they can look like in this one.</p>
        <ul>
          {evaluationCriteria.map((item, i) => (
            <li key={item.title}>
              <strong>{item.title} ({item.percentage}).</strong> {extra.shows[i]}
            </li>
          ))}
        </ul>

        <h2>Questions about the {subject} track</h2>
        {extra.questions.map((item) => (
          <section key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </section>
        ))}

        <h2>Before the sprint</h2>
        <ul>
          {GUIDES.map((item) => (
            <li key={item.path}>
              <Link href={item.path}>{item.name}</Link>: {item.summary.toLowerCase()}
            </li>
          ))}
        </ul>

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
