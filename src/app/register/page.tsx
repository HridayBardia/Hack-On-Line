import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StatementNotice } from "@/components/common/StatementNotice";
import { Panel } from "@/components/portal/AppShell";
import { AuthShell, BrandLogo } from "@/components/portal/AuthShell";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { CONTACT_EMAIL, REGISTRATION_DEADLINE_TEXT, registrationOpen, teamsOpen } from "@/lib/event";
import { getDb } from "@/lib/server/db";
import { getJuror } from "@/lib/server/judging";
import { unstopRecords } from "@/lib/server/schema";
import { getProfile, requireUser } from "@/lib/server/session";
import { normalizeTeamCode, safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Register | Hack On-Line 2027", description: "Complete your free Hack On-Line 2027 registration: your details, college and optional team code.", robots: { index: false } };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const code = typeof query.code === "string" ? normalizeTeamCode(query.code) : "";

  // A join link keeps its code through sign-in
  const user = await requireUser(code ? `/register?code=${code}` : next === "/portal" ? "/register" : next);
  if (await getProfile(user.id)) redirect(code ? `/portal?code=${code}` : next);

  const [imported] = await getDb().select().from(unstopRecords).where(eq(unstopRecords.email, user.email)).limit(1);
  const juror = await getJuror(user.email);

  const intro = (
    <>
      <BrandLogo className="w-40" />
      <h1 className="mt-5 text-3xl text-foreground">Complete your registration</h1>
      <p className="mt-2 text-sm break-all text-text-muted">
        Signed in as <span className="text-brand-cyan">{user.email}</span>
      </p>
      <StatementNotice className="mt-4" />
      {juror && (
        <p className="mt-3 text-brand-cyan">
          Here to judge? You don&apos;t need this form.{" "}
          <Link href="/jury" className="underline underline-offset-4">Open the jury portal</Link>
        </p>
      )}
      {imported && (
        <p className="mt-4 border border-brand-cyan/30 bg-brand-cyan/5 p-3 text-sm text-brand-cyan-soft">
          We found your Unstop registration and filled in what we could. Check it and finish.
        </p>
      )}
    </>
  );

  return (
    <AuthShell signedIn>
      {registrationOpen() || (imported && teamsOpen()) ? (
        <ProfileForm
          mode="register"
          intro={intro}
          email={user.email}
          next={next}
          teamCode={code}
          unstopTeam={code ? null : imported?.teamName}
          values={{
            fullName: imported?.name ?? user.name,
            phone: imported?.phone ?? "",
            college: imported?.college ?? "",
          }}
        />
      ) : (
        <Panel className="mx-auto max-w-lg">
          {intro}
          <p className="mt-5 text-text-muted">Registration closed on {REGISTRATION_DEADLINE_TEXT}. Questions? Write to {CONTACT_EMAIL}.</p>
        </Panel>
      )}
    </AuthShell>
  );
}
