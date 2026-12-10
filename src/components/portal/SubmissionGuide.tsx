import { Globe, GitBranch, KeyRound, ListChecks } from "lucide-react";
import { Panel } from "./AppShell";

const repoSteps = [
  {
    title: "Make the repository public",
    body: (
      <>
        On GitHub open your repository, then <strong>Settings → General</strong>, scroll down to <strong>Danger Zone</strong>, choose{" "}
        <strong>Change visibility → Public</strong> and confirm. Judges cannot open a private repository, and a private repository cannot be judged.
      </>
    ),
  },
  {
    title: "Push everything to the main branch before code freeze",
    body: (
      <>
        We look at the latest commit on your default branch (usually <code>main</code>). Merge your other branches into it and push before{" "}
        <strong>28 Feb, 9:00 AM IST</strong>. Commits after code freeze are flagged to the judges.
      </>
    ),
  },
  {
    title: "Start fresh at kickoff",
    body: (
      <>
        Create the repository after <strong>27 Feb, 9:00 AM IST</strong>, and make your first commit after that. Commits dated before kickoff are flagged
        to the judges. Commit small and often: a real history shows your work.
      </>
    ),
  },
  {
    title: "Paste the repository's main link",
    body: (
      <>
        Like <code>https://github.com/your-team/your-project</code>. Not a link to a file, a branch or your profile.
      </>
    ),
  },
];

const secretSteps = [
  <>Keep API keys, passwords and database links in a <code>.env</code> file, never in your code.</>,
  <>
    Add <code>.env</code> to <code>.gitignore</code> <strong>before</strong> your first commit. Commit a <code>.env.example</code> with the key names
    and no values, so judges can see what your app needs.
  </>,
  <>
    Put the real values in your hosting service&apos;s settings instead, for example Vercel → Settings → Environment Variables.
  </>,
  <>
    Pushed a key by mistake? Deleting the file is not enough, because it stays in the history. Cancel the key with the service that issued it and make a
    new one.
  </>,
  <>
    Don&apos;t commit <code>node_modules</code>, build folders (<code>dist</code>, <code>build</code>, <code>.next</code>) or virtual environments
    (<code>venv</code>).
  </>,
];

const liveSteps = [
  <>Deploy to any public host: Vercel, Netlify, Render, Railway, Fly.io, Cloudflare Pages and so on. Localhost links are not accepted.</>,
  <>Open your link in a private (incognito) window to check it works for someone who isn&apos;t you.</>,
  <>Keep it running until results are announced on 28 Feb. Judges open it during every round.</>,
];

/** What to do before submitting, in plain steps. Shown before and during the hackathon. */
export function SubmissionGuide() {
  return (
    <Panel title="Before you submit" className="mb-5">
      <p className="-mt-3 mb-5 text-sm text-text-muted">
        Each team submits three things: its GitHub repository, its live link and its README.md. Every submitted repository is checked, including with
        automated tools, for committed secrets and for commits made outside the hackathon.
      </p>

      <div className="grid gap-6 lg:grid-cols-3">
        <section>
          <h3 className="flex items-center gap-2 text-base text-foreground">
            <GitBranch className="size-4 text-brand-cyan" aria-hidden="true" /> Your GitHub repository
          </h3>
          <ol className="mt-3 space-y-3 text-sm text-text-muted">
            {repoSteps.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center bg-brand-cyan/15 font-mono text-xs text-brand-cyan">{i + 1}</span>
                <span>
                  <span className="block font-medium text-foreground">{step.title}</span>
                  {step.body}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="flex items-center gap-2 text-base text-foreground">
            <KeyRound className="size-4 text-danger-soft" aria-hidden="true" /> Keep secrets out
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-text-muted">
            {secretSteps.map((step, i) => <li key={i}>{step}</li>)}
          </ul>
        </section>

        <section>
          <h3 className="flex items-center gap-2 text-base text-foreground">
            <Globe className="size-4 text-brand-green" aria-hidden="true" /> Your live link
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-text-muted">
            {liveSteps.map((step, i) => <li key={i}>{step}</li>)}
          </ul>
          <h3 className="mt-5 flex items-center gap-2 text-base text-foreground">
            <ListChecks className="size-4 text-brand-green" aria-hidden="true" /> Your README.md
          </h3>
          <p className="mt-2 text-sm text-text-muted">
            Use the prompt below to write it, check it is true, then upload it. Uploading again replaces the earlier version.
          </p>
        </section>
      </div>
    </Panel>
  );
}
