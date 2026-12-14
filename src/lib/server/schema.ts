import { boolean, index, int, json, mediumtext, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

const createdAt = () => timestamp("created_at", { fsp: 3 }).notNull().$defaultFn(() => new Date());
const updatedAt = () =>
  timestamp("updated_at", { fsp: 3 }).notNull().$defaultFn(() => new Date()).$onUpdateFn(() => new Date());
const date = (name: string) => timestamp(name, { fsp: 3 });
const id = (name = "id") => varchar(name, { length: 36 });

/* ---------- Sign-in tables (the shape Better Auth expects) ---------- */

export const user = mysqlTable("user", {
  id: id().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = mysqlTable(
  "session",
  {
    id: id().primaryKey(),
    userId: id("user_id").notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    expiresAt: date("expires_at").notNull(),
    ipAddress: varchar("ip_address", { length: 64 }),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = mysqlTable(
  "account",
  {
    id: id().primaryKey(),
    userId: id("user_id").notNull(),
    accountId: varchar("account_id", { length: 255 }).notNull(),
    providerId: varchar("provider_id", { length: 64 }).notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: date("access_token_expires_at"),
    refreshTokenExpiresAt: date("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = mysqlTable(
  "verification",
  {
    id: id().primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: date("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/* ---------- Event tables ---------- */

export const profiles = mysqlTable("profiles", {
  userId: id("user_id").primaryKey(),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  college: varchar("college", { length: 150 }),
  branch: varchar("branch", { length: 100 }),
  status: varchar("status", { length: 20 }).notNull(),
  studyYear: int("study_year"),
  gradYear: int("grad_year"),
  github: varchar("github", { length: 200 }),
  consentAt: date("consent_at").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const teams = mysqlTable(
  "teams",
  {
    id: id().primaryKey(),
    name: varchar("name", { length: 60 }).notNull(),
    code: varchar("code", { length: 12 }).notNull(),
    leaderId: id("leader_id").notNull(),
    memberCount: int("member_count").notNull().default(0),
    /** Set for teams created from an Unstop import, so teammates land together */
    unstopRef: varchar("unstop_ref", { length: 191 }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("teams_name_uq").on(t.name), uniqueIndex("teams_code_uq").on(t.code), uniqueIndex("teams_unstop_uq").on(t.unstopRef)],
);

export const teamMembers = mysqlTable(
  "team_members",
  {
    // Primary key on the user: one team per person
    userId: id("user_id").primaryKey(),
    teamId: id("team_id").notNull(),
    joinedAt: createdAt(),
  },
  (t) => [index("team_members_team_idx").on(t.teamId)],
);

/* ---------- Submissions and judging ---------- */

export const submissions = mysqlTable("submissions", {
  teamId: id("team_id").primaryKey(),
  readme: mediumtext("readme").notNull(),
  /** The team's public deployment; required from the form, nullable for rows saved before it existed */
  liveUrl: varchar("live_url", { length: 500 }),
  /** https://github.com/owner/repo */
  repoUrl: varchar("repo_url", { length: 500 }),
  uploadedBy: id("uploaded_by").notNull(),
  updatedAt: updatedAt(),
});

/**
 * The automatic code review of a team's repository, for organisers and jurors only.
 * One per team; running it again replaces it. `report` holds the checks and the AI review.
 */
export const codeReviews = mysqlTable("code_reviews", {
  teamId: id("team_id").primaryKey(),
  /** running, done or failed */
  status: varchar("status", { length: 16 }).notNull(),
  repoUrl: varchar("repo_url", { length: 500 }).notNull(),
  commitSha: varchar("commit_sha", { length: 64 }),
  report: json("report"),
  model: varchar("model", { length: 120 }),
  error: text("error"),
  requestedBy: varchar("requested_by", { length: 255 }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Added by organisers. Matched to the Google account the juror signs in with. */
export const jurors = mysqlTable("jurors", {
  email: varchar("email", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  createdAt: createdAt(),
});

export const assignments = mysqlTable(
  "assignments",
  {
    id: id().primaryKey(),
    teamId: id("team_id").notNull(),
    jurorEmail: varchar("juror_email", { length: 255 }).notNull(),
    round: int("round").notNull(),
    startsAt: date("starts_at").notNull(),
    minutes: int("minutes").notNull(),
    meetingLink: varchar("meeting_link", { length: 500 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("assignments_uq").on(t.teamId, t.jurorEmail, t.round),
    index("assignments_juror_idx").on(t.jurorEmail),
  ],
);

export const scores = mysqlTable("scores", {
  assignmentId: id("assignment_id").primaryKey(),
  criteria: json("criteria").$type<Record<string, number>>().notNull(),
  feedback: text("feedback"),
  updatedAt: updatedAt(),
});

/* ---------- Announcements and mentors ---------- */

export const announcements = mysqlTable(
  "announcements",
  {
    id: id().primaryKey(),
    title: varchar("title", { length: 150 }).notNull(),
    body: text("body").notNull(),
    pinned: boolean("pinned").notNull().default(false),
    createdBy: varchar("created_by", { length: 255 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("announcements_created_idx").on(t.createdAt)],
);

/** Added by organisers. Matched to the Google account the mentor signs in with. */
export const mentors = mysqlTable("mentors", {
  email: varchar("email", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  /** Where the mentor holds office hours; shown to their teams */
  meetingLink: varchar("meeting_link", { length: 500 }),
  createdAt: createdAt(),
});

/** A team has at most one mentor (the team is the primary key). */
export const mentorAssignments = mysqlTable(
  "mentor_assignments",
  {
    teamId: id("team_id").primaryKey(),
    mentorEmail: varchar("mentor_email", { length: 255 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("mentor_assignments_mentor_idx").on(t.mentorEmail)],
);

export const unstopRecords =mysqlTable("unstop_records", {
  email: varchar("email", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  college: varchar("college", { length: 150 }),
  teamName: varchar("team_name", { length: 60 }),
  raw: json("raw").$type<Record<string, string>>(),
  importedAt: updatedAt(),
});
