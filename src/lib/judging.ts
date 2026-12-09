// Rounds, scoring rules and the README prompt, shared by the participant, jury and admin pages.
import { evaluationCriteria } from "@/lib/rubric";

export const ROUNDS = [
  { id: 1, name: "Round 1", at: "2027-02-27T18:00:00+05:30", when: "27 Feb, from 6:00 PM IST", focus: "First evaluation of progress: is the problem clear, is the plan sound, and is real work under way?" },
  { id: 2, name: "Round 2", at: "2027-02-28T08:00:00+05:30", when: "28 Feb, from 8:00 AM IST", focus: "Second evaluation, in the 23rd hour: does the product work end to end and is it deployed?" },
  { id: 3, name: "Top 10 round", at: "2027-02-28T11:00:00+05:30", when: "28 Feb, from 11:00 AM IST", focus: "Live demo and questions about how the team built it." },
] as const;

export const roundName = (id: number) => ROUNDS.find((r) => r.id === id)?.name ?? `Round ${id}`;

export const MAX_SCORE = 10;

// Titles, weights and summaries come from the public rubric; the guide text helps jurors score alike
const details = [
  { id: "architecture", guide: "Look at how the code is organised, how data and errors flow, and whether the team can explain their choices. 9-10: well structured and explained with confidence. 5-6: works but tangled. 1-2: little original code." },
  { id: "execution", guide: "Open the live link and try the main flow. 9-10: deployed and works, including bad input. 5-6: main flow works with rough edges. 1-2: only runs locally or breaks." },
  { id: "ux", guide: "Try it on a phone-sized screen too. 9-10: obvious to use and consistent. 5-6: usable but confusing in places. 1-2: hard to use." },
  { id: "originality", guide: "Is the problem real and the approach their own? 9-10: fresh angle with clear users. 5-6: familiar idea done sensibly. 1-2: copy of an existing product." },
];

export const CRITERIA = evaluationCriteria.map((c, i) => ({
  ...details[i],
  title: c.title,
  summary: c.summary,
  weight: parseInt(c.percentage, 10),
}));

export type Scores = Record<string, number>;

/** Weighted result out of 100. */
export function weightedTotal(scores: Scores): number {
  const total = CRITERIA.reduce((sum, c) => sum + ((scores[c.id] ?? 0) / MAX_SCORE) * c.weight, 0);
  return Math.round(total * 10) / 10;
}

export const README_MAX_BYTES = 200_000;

export const README_PROMPT = `You are helping our team document the project we built for Hack On-Line 2027, a 24-hour hackathon.

Read the whole codebase, then write a file named README.md. Use only what is really in the code. Do not invent features, numbers or links. If you cannot find something, write "Not included" or ask us.

Use these headings:

# <Project name>
One sentence on what it does.

## Team
Team name and what each member worked on.

## Problem and track
The track we chose (Agriculture, Healthcare, Space, Crypto & Privacy, or Clean & Green Tech), the problem, and who has it.

## Solution
What we built and what makes our approach different.

## Links
- Live deployment:
- Source repository:
- 2-minute demo video:

## Features that work today
A short list. Put unfinished items under a separate "Not finished" list.

## Architecture
The main parts, how data moves between them, and the main decisions with the reason for each.

## Tech stack
Languages, frameworks, services, AI models and any third-party code or templates we reused.

## How to run it
Exact setup and run commands, and the names of required environment variables. Never include real keys or passwords.

## Error handling and limits
What happens when things go wrong, and known limitations.

## What we would do next

Keep it under 800 words, in plain language.`;
