import { AppShell } from "@/components/portal/AppShell";
import { getUser, isAdmin } from "@/lib/server/session";

// Pages answer "not found" to anyone who is not an organiser.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getUser();
  if (!user || !isAdmin(user.email)) return children;

  return (
    <AppShell admin user={{ name: user.name, email: user.email }}>
      {children}
    </AppShell>
  );
}
