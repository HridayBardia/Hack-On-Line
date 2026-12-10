// Form rules, shared by the server actions and the forms.
import { z } from "zod";

export const STATUSES = [
  { value: "student", label: "Student" },
  { value: "graduate", label: "Graduated" },
  { value: "professional", label: "Working professional" },
] as const;

export const STUDY_YEARS = [1, 2, 3, 4, 5, 6] as const;

export type FormState = {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

/** Accepts "hol-ab23cd", "AB23CD" or with spaces. Returns "" if it cannot be a code. */
export function normalizeTeamCode(input: string): string {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = compact.length === 9 && compact.startsWith("HOL") ? compact.slice(3) : compact;
  return /^[A-Z0-9]{6}$/.test(body) ? `HOL-${body}` : "";
}

/** Only same-site paths, so a link cannot send people elsewhere after sign-in. */
export function safeNext(value: unknown, fallback = "/portal"): string {
  return typeof value === "string" && /^\/(?![/\\])[\w\-./]*(\?[\w\-=&%]*)?$/.test(value) ? value : fallback;
}

/** A live, public deployment: http(s) only, and never a local or private address */
export const liveUrlSchema = z
  .string()
  .trim()
  .min(1, "Add the link where your project is live.")
  .max(500, "Keep the link under 500 characters.")
  .transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`))
  .refine((v) => {
    try {
      const { protocol, hostname } = new URL(v);
      const local = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)/i.test(hostname) || hostname.endsWith(".local");
      return (protocol === "https:" || protocol === "http:") && hostname.includes(".") && !local;
    } catch {
      return false;
    }
  }, "Enter a public link, like https://your-app.vercel.app. Localhost links are not accepted.");

/** A GitHub repository, stored as https://github.com/owner/repo */
export const repoUrlSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/\.git$/i, "").replace(/\/+$/, ""))
  .refine((v) => /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(v), "Enter your GitHub repository link, like https://github.com/team/project.")
  .transform((v) => `https://github.com/${v}`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => v || null);

const optionalYear = z
  .string()
  .trim()
  .transform((v) => (v ? Number(v) : null))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 1980 && v <= 2035), "Enter a year between 1980 and 2035.");

export const profileSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100, "Keep this under 100 characters."),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s\-().]/g, ""))
      .refine((v) => /^\+?\d{7,15}$/.test(v), "Enter a valid phone number, with country code if outside India."),
    college: optionalText(150),
    status: z.enum(["student", "graduate", "professional"], "Choose one."),
    studyYear: z
      .string()
      .transform((v) => (v ? Number(v) : null))
      .refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 6), "Choose your year."),
    gradYear: optionalYear,
    github: z
      .string()
      .trim()
      .transform((v) => v.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/^@/, "").replace(/\/+$/, ""))
      .refine((v) => v === "" || /^[A-Za-z0-9-]{1,39}$/.test(v), "Enter your GitHub username or profile link.")
      .transform((v) => (v ? `https://github.com/${v}` : null)),
  })
  .superRefine((data, ctx) => {
    if (data.status === "student" && data.studyYear === null) {
      ctx.addIssue({ code: "custom", path: ["studyYear"], message: "Choose your year of study." });
    }
    if (data.status !== "professional" && data.gradYear === null) {
      ctx.addIssue({ code: "custom", path: ["gradYear"], message: "Enter your graduation year." });
    }
  })
  .transform((data) => ({ ...data, studyYear: data.status === "student" ? data.studyYear : null }));

export const teamNameSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(40, "Keep the name under 40 characters.")
  .regex(/^[\p{L}\p{N} _.\-!&']+$/u, "Use letters, numbers, spaces and . _ - ! & ' only.");

export const emailSchema = z.string().trim().toLowerCase().max(255).pipe(z.email("Enter a valid email address."));
