import "server-only";
import nodemailer from "nodemailer";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/event";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendInviteEmail(invite: { to: string; teamName: string; inviterName: string; code: string; link: string }) {
  const { to, teamName, inviterName, code, link } = invite;
  const subject = `Join team "${teamName}" at ${SITE_NAME} 2027`;
  const text = [
    `${inviterName} invited you to join the team "${teamName}" for ${SITE_NAME} 2027,`,
    "a free 24-hour online hackathon on 27-28 February 2027.",
    "",
    `Accept the invite: ${link}`,
    `Sign in with this email address (${to}). The link works for 7 days.`,
    "",
    `Using a different Google account? Register on the site and enter team code ${code}.`,
    "",
    "If you did not expect this, you can ignore it.",
  ].join("\n");

  const html = `<!doctype html>
<body style="margin:0;background:#050607;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#F2F7F5">
  <div style="max-width:520px;margin:0 auto;background:#101417;border:1px solid #1f2a2f;border-radius:16px;padding:32px">
    <p style="margin:0;color:#02E2F8;font-size:12px;letter-spacing:2px;text-transform:uppercase">${SITE_NAME} 2027</p>
    <h1 style="margin:16px 0 0;font-size:24px;line-height:1.3">${escapeHtml(inviterName)} invited you to join &ldquo;${escapeHtml(teamName)}&rdquo;</h1>
    <p style="color:#9BA7AD;line-height:1.6">A free 24-hour online hackathon, 27&ndash;28 February 2027.</p>
    <p style="margin:28px 0"><a href="${escapeHtml(link)}" style="background:#27F657;color:#050607;padding:14px 24px;border-radius:8px;font-weight:bold;text-decoration:none">Accept invite</a></p>
    <p style="color:#9BA7AD;line-height:1.6">Sign in with <b style="color:#F2F7F5">${escapeHtml(to)}</b>. The link works for 7 days.</p>
    <p style="color:#9BA7AD;line-height:1.6">Using a different Google account? Register on the site and enter this team code:</p>
    <p style="font-family:Consolas,monospace;font-size:24px;letter-spacing:4px;color:#27F657;margin:8px 0">${escapeHtml(code)}</p>
    <p style="color:#9BA7AD;font-size:12px;margin-top:28px">If you did not expect this, you can ignore it.</p>
  </div>
</body>`;

  await deliver({ to, subject, text, html });
}

type Message = { to: string | string[]; bcc?: string[]; subject: string; text: string; html: string };

/** Sends one message. Without SMTP settings it only logs, except in production where that is an error. */
async function deliver({ to, bcc, subject, text, html }: Message) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP is not configured");
    console.info(`[mail not configured] To: ${[to, bcc ?? []].flat().join(", ")}\nSubject: ${subject}\n${text}`);
    return;
  }

  const port = Number(SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await transport.sendMail({ from: MAIL_FROM || `${SITE_NAME} <${SMTP_USER}>`, to, bcc, subject, text, html });
}

/** The same dark card the invite uses. `body` is already escaped HTML. */
function card(heading: string, body: string) {
  return `<!doctype html>
<body style="margin:0;background:#050607;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#F2F7F5">
  <div style="max-width:520px;margin:0 auto;background:#101417;border:1px solid #1f2a2f;border-radius:16px;padding:32px">
    <p style="margin:0;color:#02E2F8;font-size:12px;letter-spacing:2px;text-transform:uppercase">${SITE_NAME} 2027</p>
    <h1 style="margin:16px 0 0;font-size:24px;line-height:1.3">${escapeHtml(heading)}</h1>
    ${body}
  </div>
</body>`;
}

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => `<p style="color:#9BA7AD;line-height:1.6;white-space:pre-line">${escapeHtml(p.trim())}</p>`)
    .join("");

const button = (href: string, label: string) =>
  `<p style="margin:28px 0"><a href="${escapeHtml(href)}" style="background:#27F657;color:#050607;padding:14px 24px;border-radius:8px;font-weight:bold;text-decoration:none">${escapeHtml(label)}</a></p>`;

const BATCH = 50;

/** An organiser announcement to many people. Recipients are hidden from each other (BCC). */
export async function sendAnnouncementEmail(recipients: string[], title: string, body: string, link: string) {
  const text = `${title}\n\n${body}\n\nSee it in your portal: ${link}`;
  const html = card(title, paragraphs(body) + button(link, "Open the portal"));
  for (let i = 0; i < recipients.length; i += BATCH) {
    await deliver({ to: visibleTo(), bcc: recipients.slice(i, i + BATCH), subject: `${SITE_NAME}: ${title}`, text, html });
  }
}

/** Tells a team its judging time and meeting link, or reminds it. */
export async function sendSlotEmail(slot: { recipients: string[]; team: string; round: string; when: string; minutes: number; meetingLink: string; reminder?: boolean }) {
  const { recipients, team, round, when, minutes, meetingLink, reminder } = slot;
  const subject = `${reminder ? "Reminder: " : ""}${round} judging for "${team}" at ${SITE_NAME} 2027`;
  const text = [
    reminder ? `Your judging slot is coming up, team ${team}.` : `Your judging time is set, team ${team}.`,
    "",
    `${round}: ${when} IST (${minutes} minutes)`,
    `Meeting link: ${meetingLink}`,
    "",
    "Join a few minutes early, with your project open and ready to show.",
  ].join("\n");
  const html = card(
    reminder ? "Your judging slot is coming up" : "Your judging time is set",
    paragraphs(`${team}\n\n${round}: ${when} IST (${minutes} minutes)\n\nJoin a few minutes early, with your project open and ready to show.`) + button(meetingLink, "Join the meeting"),
  );
  await deliver({ to: visibleTo(), bcc: recipients, subject, text, html });
}

/** Messages with only BCC recipients still need a visible "to": the organisers' own address. */
function visibleTo() {
  return process.env.SMTP_USER || CONTACT_EMAIL;
}

