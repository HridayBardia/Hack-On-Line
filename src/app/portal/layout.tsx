import { AppShell } from "@/components/portal/AppShell";
import { getProfile, getUser, isAdmin } from "@/lib/server/session";

// The menu and background stay put while pages change. Each page still checks access itself.
export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const user = await getUser();
  const profile = user && (await getProfile(user.id));
  if (!user || !profile) return children;

  return (
    <AppShell admin={isAdmin(user.email)} user={{ name: profile.fullName, email: user.email }}>
      {children}
    </AppShell>
  );
}
