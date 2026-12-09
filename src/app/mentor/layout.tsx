import { AppShell } from "@/components/portal/AppShell";
import { getUser } from "@/lib/server/session";

// Each page checks that the person is on the mentor list.
export default async function MentorLayout({ children }: LayoutProps<"/mentor">) {
  const user = await getUser();
  if (!user) return children;

  return (
    <AppShell area="mentor" user={{ name: user.name, email: user.email }}>
      {children}
    </AppShell>
  );
}
