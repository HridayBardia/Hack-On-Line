# Hack On-Line 2027

Event website with registration, a participant portal, teams and an organiser admin. Built with Next.js and deployed on Vercel.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in (TiDB, Upstash, organiser emails).
3. In TiDB, create the database named at the end of `DATABASE_URL`, then run `npm run db:push` to create the tables.
4. `npm run dev` and open http://localhost:3000.

Without the Upstash values, local development counts limits in memory. In production they are required. The site sends no email: teammates join with a team code or a join link.

## Deploy

Add every variable from `.env.example` in Vercel, with `BETTER_AUTH_URL=https://www.hackon-line.co.in`. Run `npm run db:push` once against the production database before opening registration, and again after any change to `src/lib/server/schema.ts`.

Google sign-in runs through Firebase (config in `src/lib/firebase-config.ts`). In Firebase console > Authentication, keep the Google provider on and add the live domain under Settings > Authorised domains. The privacy page is at `/privacy`.

## Pages

| Route | Purpose |
|---|---|
| `/login`, `/register` | Google sign-in and the registration form |
| `/portal` | Countdown, progress, next step and schedule; `/portal/team`, `/portal/project` (README), `/portal/judging` and `/portal/profile` |
| `/mentor` | Mentors (added in `/admin/mentors`): their teams |
| `/jury` | Jurors: assigned teams, their READMEs, scoring |
| `/admin` | Organisers only (`ADMIN_EMAILS`): search, export, Unstop CSV import |
| `/admin/judging` | Organisers: add jurors, allot teams and times, see results |

## Judging

1. Add each juror's Google email in `/admin/judging`. They sign in at `/jury` (no registration form).
2. Pick a juror, round, teams, first start time (IST), minutes per team and a meeting link. Teams get back-to-back slots and see them in their portal.
3. Jurors score each criterion from 0 to 10. Weights come from `src/lib/rubric.ts`; the guidance text and README prompt are in `src/lib/judging.ts`.
4. Scores are visible to organisers and the juror who gave them, not to participants.

## Rules the code enforces

- Teams have 1 to 5 members (`TEAM_MAX` in `src/lib/event.ts`), one team per person.
- Registration and team changes close at `EVENT_START`.
- A join link is `/register?code=HOL-XXXXXX`; it is the team code in a link, and anyone with it can join until the team is full or the leader makes a new code.
