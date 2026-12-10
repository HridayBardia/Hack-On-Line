import { ExternalLink, GitBranch, Globe } from "lucide-react";

/** The live app and repository a team submitted. Links open in a new tab and pass no referrer. */
export function ProjectLinks({ liveUrl, repoUrl }: { liveUrl?: string | null; repoUrl?: string | null }) {
  if (!liveUrl && !repoUrl) return <p className="text-sm text-text-muted">No links submitted yet.</p>;
  const links = [
    { label: "Live app", url: liveUrl, icon: Globe },
    { label: "GitHub repository", url: repoUrl, icon: GitBranch },
  ];
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {links.map(({ label, url, icon: Icon }) => (
        <li key={label}>
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="group flex min-h-14 items-center gap-3 border border-white/10 bg-white/4 px-3 py-2 transition-colors hover:border-brand-cyan/60"
            >
              <Icon className="size-5 shrink-0 text-brand-cyan" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-text-muted">{label}</span>
                <span className="block truncate text-sm text-foreground group-hover:text-brand-cyan">{url.replace(/^https?:\/\//, "")}</span>
              </span>
              <ExternalLink className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
            </a>
          ) : (
            <span className="flex min-h-14 items-center gap-3 border border-dashed border-white/15 px-3 text-sm text-text-muted">
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {label}: not submitted
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
