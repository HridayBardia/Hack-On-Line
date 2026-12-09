import { AppShell } from "@/components/portal/AppShell";
import { getUser } from "@/lib/server/session";

// Each page checks that the person is on the jury.
export default async function JuryLayout({ children }: LayoutProps<"/jury">) {
  const user = await getUser();
  if (!user) return children;

  return (
    <AppShell area="jury" user={{ name: user.name, email: user.email }}>
      {children}
    </AppShell>
  );
}
