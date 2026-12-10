import "server-only";
import type { TreeFile } from "@/lib/review/scan";

// Reads a public GitHub repository. A GITHUB_TOKEN (read-only, public repositories) raises
// GitHub's limit from 60 to 5,000 requests an hour; each review uses about 4 plus the files.

export class ReviewError extends Error {}

const API = "https://api.github.com";

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "hackon-line-code-review",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function gh(path: string) {
  const response = await fetch(`${API}${path}`, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (response.status === 404) throw new ReviewError("Repository not found. It may be private, renamed or deleted.");
  if (response.status === 403 || response.status === 429) throw new ReviewError("GitHub rate limit reached. Add a GITHUB_TOKEN, or try again in an hour.");
  if (!response.ok) throw new ReviewError(`GitHub answered ${response.status}.`);
  return response;
}

export function parseRepoUrl(url: string) {
  const match = url.match(/^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})$/);
  if (!match) throw new ReviewError("That is not a GitHub repository link.");
  return { owner: match[1], repo: match[2] };
}

/**
 * Checked when a team submits: a message if the repository cannot be opened by judges,
 * or null if it is fine. When GitHub itself can't be asked, the submission is not blocked.
 */
export async function publicRepoProblem(url: string): Promise<string | null> {
  const { owner, repo } = parseRepoUrl(url);
  try {
    const response = await fetch(`${API}/repos/${owner}/${repo}`, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (response.status === 404) return "We can't open this repository. Check the link, and make the repository public (Settings → General → Danger Zone → Change visibility).";
    if (!response.ok) return null;
    const meta = (await response.json()) as { private?: boolean };
    return meta.private ? "This repository is private. Make it public (Settings → General → Danger Zone → Change visibility) so judges can open it." : null;
  } catch {
    return null;
  }
}

export type Snapshot = {
  owner: string;
  repo: string;
  branch: string;
  sha: string;
  tree: TreeFile[];
  truncated: boolean;
  commits: { total: number; first: string | null; last: string | null; dates: string[] };
};

/** Repository details, its commit history and the full file list at the latest commit. */
export async function snapshot(repoUrl: string): Promise<Snapshot> {
  const { owner, repo } = parseRepoUrl(repoUrl);
  const base = `/repos/${owner}/${repo}`;

  const meta = (await (await gh(base)).json()) as { default_branch: string; private: boolean; size: number };
  if (meta.private) throw new ReviewError("The repository is private. Ask the team to make it public.");
  if (meta.size > 500_000) throw new ReviewError("The repository is over 500 MB, too large to review.");

  // Newest 100 commits; the Link header tells how many pages there are, so the last page holds the first commit
  const firstPage = await gh(`${base}/commits?sha=${encodeURIComponent(meta.default_branch)}&per_page=100`);
  const newest = (await firstPage.json()) as { sha: string; commit: { author: { date: string } | null; committer: { date: string } | null } }[];
  if (newest.length === 0) throw new ReviewError("The repository has no commits.");
  const lastPage = Number(firstPage.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/)?.[1] ?? 1);
  const oldest =
    lastPage > 1
      ? ((await (await gh(`${base}/commits?sha=${encodeURIComponent(meta.default_branch)}&per_page=100&page=${lastPage}`)).json()) as typeof newest)
      : newest;
  const dateOf = (c: (typeof newest)[number]) => c.commit.author?.date ?? c.commit.committer?.date ?? null;
  const sha = newest[0].sha;

  const treeResponse = (await (await gh(`${base}/git/trees/${sha}?recursive=1`)).json()) as {
    tree: { path: string; type: string; size?: number }[];
    truncated: boolean;
  };

  return {
    owner,
    repo,
    branch: meta.default_branch,
    sha,
    tree: treeResponse.tree.filter((e) => e.type === "blob").map((e) => ({ path: e.path, size: e.size ?? 0 })),
    truncated: treeResponse.truncated,
    commits: {
      total: (lastPage - 1) * 100 + oldest.length,
      first: dateOf(oldest[oldest.length - 1]),
      last: dateOf(newest[0]),
      dates: [...newest, ...(lastPage > 1 ? oldest : [])].map(dateOf).filter((d): d is string => d !== null),
    },
  };
}

/** Raw text of some files at one commit, a few at a time. Files that fail are left out. */
export async function readFiles(snap: Snapshot, paths: string[], maxBytes = 60_000): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const queue = [...paths];
  const worker = async () => {
    for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
      try {
        const url = `https://raw.githubusercontent.com/${snap.owner}/${snap.repo}/${snap.sha}/${path.split("/").map(encodeURIComponent).join("/")}`;
        const response = await fetch(url, { headers: { "User-Agent": "hackon-line-code-review" }, cache: "no-store", signal: AbortSignal.timeout(15_000) });
        if (!response.ok) continue;
        const text = await response.text();
        if (!text.includes("\u0000")) out.set(path, text.slice(0, maxBytes));
      } catch {
        // a slow or missing file only means one file fewer in the review
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return out;
}
