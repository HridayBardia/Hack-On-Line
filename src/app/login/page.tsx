import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StatementNotice } from "@/components/common/StatementNotice";
import { Panel } from "@/components/portal/AppShell";
import { AuthShell, BrandLogo } from "@/components/portal/AuthShell";
import { GoogleButton } from "@/components/portal/AuthButtons";
import { getUser } from "@/lib/server/session";
import { safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Log in or register | Hack On-Line 2027", description: "Sign in with Google to register for Hack On-Line 2027 or return to your participant portal.", robots: { index: false } };

const facts = [
  { value: "24h", label: "to build and ship" },
  { value: "1–5", label: "people in a team" },
  { value: "Free", label: "to enter" },
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getUser()) redirect(next);

  return (
    <AuthShell
      aside={
        <>
          <BrandLogo className="w-56 sm:w-80" />
          <p className="mt-6 font-display text-3xl font-bold text-foreground sm:text-4xl">Build and ship in 24 hours.</p>
          <p className="mt-2 text-text-muted">Online, 27 to 28 February 2027, 9:00 AM to 9:00 AM IST.</p>
          <dl className="mt-6 hidden max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-5 sm:grid">
            {facts.map((fact) => (
              <div key={fact.value} className="flex flex-col-reverse">
                <dt className="text-sm text-text-muted">{fact.label}</dt>
                <dd className="font-display text-2xl font-bold text-brand-cyan">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <StatementNotice className="mt-6 max-w-md" />
        </>
      }
    >
      <Panel tone="go" className="mx-auto max-w-md !p-7 sm:!p-9">
        <h1 className="text-3xl text-foreground">Log in or register</h1>
        <p className="mt-2 text-text-muted">One button for both.</p>
        {query.error && (
          <p role="alert" className="mt-4 text-sm text-danger-soft">Sign-in did not finish. Please try again.</p>
        )}
        <div className="mt-6">
          <GoogleButton next={next} />
        </div>
        <ol className="mt-7 space-y-3 border-t border-white/10 pt-5">
          {["Sign in with Google", "Fill in one short form", "Create or join your team"].map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-sm text-foreground">
              <span className="grid size-7 place-items-center rounded-full border border-brand-cyan/60 font-mono text-xs text-brand-cyan">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-text-muted">
          How we use your details:{" "}
          <Link href="/privacy" className="text-brand-cyan underline underline-offset-4">privacy notice</Link>
        </p>
      </Panel>
    </AuthShell>
  );
}
