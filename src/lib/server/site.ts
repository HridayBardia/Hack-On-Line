import "server-only";
import { SITE_URL } from "@/lib/event";

/** The address teammates' join links start with. The configured one, never the request's Host header. */
export const siteBase = () => (process.env.BETTER_AUTH_URL || SITE_URL).replace(/\/$/, "");
