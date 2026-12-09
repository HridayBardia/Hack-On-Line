import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const rules = {
  join: { limit: 10, window: "10 m" }, // team code attempts per person
  invite: { limit: 10, window: "1 d" }, // invite emails per person
  teamInvite: { limit: 20, window: "1 d" }, // invite emails per team
  recipient: { limit: 3, window: "1 d" }, // emails to one address
  form: { limit: 30, window: "10 m" }, // other form submits per person
  // Gmail allows roughly 500 a day, so stop short of that
  mailDaily: { limit: 450, window: "1 d" },
} as const;

export type Rule = keyof typeof rules;

const limiters = new Map<Rule, Ratelimit>();
const memory = new Map<string, { count: number; resetAt: number }>();

function windowMs(window: string) {
  const [amount, unit] = window.split(" ");
  return Number(amount) * (unit === "d" ? 86_400_000 : 60_000);
}

/** True if the action is allowed. */
export async function allow(rule: Rule, key: string): Promise<boolean> {
  const { limit, window } = rules[rule];

  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    if (process.env.NODE_ENV === "production") throw new Error("Upstash Redis is not configured");
    // Local development only: counts are kept in this process
    const now = Date.now();
    const entry = memory.get(`${rule}:${key}`);
    if (!entry || entry.resetAt <= now) {
      memory.set(`${rule}:${key}`, { count: 1, resetAt: now + windowMs(window) });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  }

  let limiter = limiters.get(rule);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(limit, window),
      prefix: `hol:${rule}`,
    });
    limiters.set(rule, limiter);
  }
  return (await limiter.limit(key)).success;
}
