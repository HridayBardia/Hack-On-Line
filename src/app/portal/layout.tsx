import { StatementNotice } from "@/components/common/StatementNotice";
import { AppShell } from "@/components/portal/AppShell";
import { WhatsAppCommunity } from "@/components/portal/WhatsAppCommunity";
import { getProfile, getUser, isAdmin } from "@/lib/server/session";

// The menu and background stay put while pages change. Each page still checks access itself.
export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const user = await getUser();
  const profile = user && (await getProfile(user.id));
  if (!user || !profile) return children;

  return (
    <AppShell admin={isAdmin(user.email)} user={{ name: profile.fullName, email: user.email }}>
      <StatementNotice portal hideOn="/portal" className="mb-8" />
      {children}
      <WhatsAppCommunity />
    </AppShell>
  );
}
