import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { AnnouncementControls, PostForm } from "@/components/portal/AnnouncementsAdmin";
import { listAnnouncements } from "@/lib/server/announcements";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Announcements admin | Hack On-Line 2027", description: "Post announcements to every participant's portal and inbox.", robots: { index: false } };

const posted = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function AnnouncementsAdminPage() {
  await requireAdmin();
  const items = await listAnnouncements();

  return (
    <>
      <PageHeader title="Announcements">Post news to every participant. It appears on their portal home, and can be emailed too.</PageHeader>

      <Panel title="New announcement">
        <PostForm />
      </Panel>

      <Panel title={`Posted (${items.length})`} className="mt-5">
        {items.length === 0 && <p className="text-text-muted">Nothing posted yet.</p>}
        <ul className="divide-y divide-white/10">
          {items.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg break-words text-foreground">
                  {a.pinned && <span className="mr-2 text-xs text-brand-cyan">PINNED</span>}
                  {a.title}
                </h3>
                <p className="text-xs text-text-muted">{posted.format(a.createdAt)} IST · {a.createdBy}</p>
                <p className="mt-2 text-sm whitespace-pre-line text-text-muted">{a.body}</p>
              </div>
              <AnnouncementControls id={a.id} title={a.title} pinned={a.pinned} />
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
