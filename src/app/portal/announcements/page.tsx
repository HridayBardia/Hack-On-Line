import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { listAnnouncements } from "@/lib/server/announcements";
import { requireRegistered } from "@/lib/server/session";

export const metadata: Metadata = { title: "Announcements | Hack On-Line 2027", description: "News and updates from the Hack On-Line organisers.", robots: { index: false } };

const posted = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function AnnouncementsPage() {
  await requireRegistered("/portal/announcements");
  const items = await listAnnouncements();

  return (
    <>
      <PageHeader title="Announcements">News and updates from the organisers. Pinned items stay on top.</PageHeader>

      {items.length === 0 && (
        <Panel>
          <p className="text-text-muted">Nothing yet. Organisers will post here, and we will email you for anything urgent.</p>
        </Panel>
      )}

      <ul className="space-y-4">
        {items.map((a) => (
          <li key={a.id}>
            <Panel title={a.title} tone={a.pinned ? "info" : undefined} aside={<span className="text-sm text-text-muted">{a.pinned ? "Pinned · " : ""}{posted.format(a.createdAt)} IST</span>}>
              <p className="whitespace-pre-line text-text-muted">{a.body}</p>
            </Panel>
          </li>
        ))}
      </ul>
    </>
  );
}
