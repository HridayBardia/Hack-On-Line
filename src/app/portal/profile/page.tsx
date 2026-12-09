import type { Metadata } from "next";
import { PageHeader } from "@/components/portal/AppShell";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { requireRegistered } from "@/lib/server/session";

export const metadata: Metadata = { title: "Your details | Hack On-Line 2027", description: "Update the details you registered with.", robots: { index: false } };

export default async function ProfilePage() {
  const { user, profile } = await requireRegistered("/portal/profile");

  return (
    <>
      <PageHeader title="Your details">Organisers use these to run the event and to reach you.</PageHeader>
      <ProfileForm mode="edit" email={user.email} values={profile} />
    </>
  );
}
