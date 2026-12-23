// The run of the event, shared by the hero timeline, the schedule and the tracks.

export interface Stage {
  id: string;
  /** ISO time with the IST offset */
  at: string;
  name: string;
  detail: string;
}

export const STAGES: Stage[] = [
  {
    id: "tracks",
    at: "2027-02-27T08:45:00+05:30",
    name: "Problem statements out",
    detail: "15 minutes before the start, in your portal and on Unstop. Read them and choose one.",
  },
  {
    id: "start",
    at: "2027-02-27T09:00:00+05:30",
    name: "Hacking starts",
    detail: "The 24 hours begin. Start building, and make your first commit after this time.",
  },
  {
    id: "round1",
    at: "2027-02-27T18:00:00+05:30",
    name: "Judging round 1",
    detail: "Judges carry out the first evaluation of every team's progress.",
  },
  {
    id: "mentors",
    at: "2027-02-28T02:00:00+05:30",
    name: "Mentor office hours",
    detail: "Mentors help with debugging, architecture and deployment problems.",
  },
  {
    id: "round2",
    at: "2027-02-28T08:00:00+05:30",
    name: "Judging round 2",
    detail: "The second evaluation, in the 23rd hour of the sprint.",
  },
  {
    id: "freeze",
    at: "2027-02-28T09:00:00+05:30",
    name: "Code freeze",
    detail: "Submissions close on Unstop. Send your live project link and a 2-minute walkthrough.",
  },
  {
    id: "round3",
    at: "2027-02-28T11:00:00+05:30",
    name: "Top 10 round",
    detail: "The top 10 teams demonstrate their projects live and answer questions about how they built them.",
  },
  {
    id: "awards",
    at: "2027-02-28T18:30:00+05:30",
    name: "Awards",
    detail: "Winners are announced across all five tracks.",
  },
];

export const TRACKS_RELEASE = Date.parse(STAGES[0].at);

const IST_OFFSET_MS = 5.5 * 3_600_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Formatted by hand so the server and every browser produce identical text
function toIst(ms: number) {
  return new Date(ms + IST_OFFSET_MS);
}

export function formatDay(ms: number) {
  const d = toIst(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function formatTime(ms: number) {
  const d = toIst(ms);
  const hours = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}

/** "63d 4h", "5h 20m" or "12m" */
export function formatSpan(ms: number) {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/** Index of the latest stage that has started at `ms`, or -1 before the first */
export function stageIndexAt(ms: number) {
  return STAGES.findLastIndex((stage) => Date.parse(stage.at) <= ms);
}

/** The stage happening right now. The last stage stays current for one hour. */
export function liveStageIndex(now: number | null) {
  if (now === null || now > Date.parse(STAGES[STAGES.length - 1].at) + 3_600_000) return -1;
  return stageIndexAt(now);
}
