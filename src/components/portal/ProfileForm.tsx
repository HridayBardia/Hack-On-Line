"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Checkbox, FormMessage, Input, Select, SubmitButton, useFormAction } from "@/components/ui/form";
import { saveProfile } from "@/app/register/actions";
import { STATUSES, STUDY_YEARS } from "@/lib/validation";
import { Panel } from "./AppShell";
import { PassCard } from "./PassCard";

export type ProfileValues = {
  fullName?: string;
  phone?: string;
  college?: string | null;
  status?: string;
  studyYear?: number | null;
  gradYear?: number | null;
  github?: string | null;
};

type Props = {
  email: string;
  values: ProfileValues;
  /** "register" adds the team code and consent; "edit" is the portal's profile page */
  mode: "register" | "edit";
  next?: string;
  teamCode?: string;
  /** Heading shown above the pass */
  intro?: ReactNode;
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-b border-white/10 pb-7">
      <h2 className="text-lg text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function ProfileForm({ email, values, mode, next, teamCode, intro }: Props) {
  const { state, pending, formProps } = useFormAction(saveProfile);
  const [status, setStatus] = useState(values.status ?? "");
  const [pass, setPass] = useState({ name: values.fullName ?? "", college: values.college ?? "", code: teamCode ?? "" });
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  const registering = mode === "register";
  const invited = next?.startsWith("/invite/");

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12">
      <div className="lg:sticky lg:top-28">
        {intro}
        <div className={intro ? "mt-6 hidden lg:block" : "hidden lg:block"}>
          <PassCard
            name={pass.name}
            college={pass.college}
            code={pass.code.toUpperCase()}
            line={STATUSES.find((s) => s.value === status)?.label ?? "Participant"}
          />
        </div>
      </div>
      <Panel>
    <form
      {...formProps}
      onChange={(event) => {
        const data = new FormData(event.currentTarget);
        setPass({ name: String(data.get("fullName") ?? ""), college: String(data.get("college") ?? ""), code: String(data.get("teamCode") ?? teamCode ?? "") });
      }}
      className="space-y-7"
    >
      {next && <input type="hidden" name="next" value={next} />}

      <Group title="About you">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" name="fullName" autoComplete="name" required maxLength={100} defaultValue={values.fullName} error={error("fullName")} />
          <Input label="Phone number" name="phone" type="tel" autoComplete="tel" required maxLength={20} placeholder="+91 98765 43210" defaultValue={values.phone} error={error("phone")} />
        </div>
        <Input label="Email" type="email" value={email} disabled hint="From your Google account." />
        <Input label="GitHub username or link" optional name="github" maxLength={200} defaultValue={values.github ?? ""} error={error("github")} />
      </Group>

      <Group title="Study and work">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-foreground">You are</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {STATUSES.map((s) => (
              <label key={s.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value={s.value}
                  required
                  checked={status === s.value}
                  onChange={() => setStatus(s.value)}
                  className="peer sr-only"
                />
                <span className="chamfer flex h-full min-h-12 items-center justify-center bg-white/6 px-3 text-center text-sm font-medium text-text-muted transition-colors peer-checked:bg-brand-green peer-checked:text-black peer-focus-visible:underline hover:text-foreground">
                  {s.label}
                </span>
              </label>
            ))}
          </div>
          {error("status") && <p className="mt-1.5 text-sm text-danger-soft">{error("status")}</p>}
        </fieldset>

        {status && (
          <div className="grid gap-4 sm:grid-cols-2">
            {status === "student" && (
              <Select label="Year of study" name="studyYear" required defaultValue={values.studyYear ?? ""} error={error("studyYear")}>
                <option value="" disabled>Choose your year</option>
                {STUDY_YEARS.map((year) => (
                  <option key={year} value={year}>Year {year}</option>
                ))}
              </Select>
            )}
            <Input
              label={status === "student" ? "Expected graduation year" : "Graduation year"}
              optional={status === "professional"}
              name="gradYear"
              type="number"
              inputMode="numeric"
              min={1980}
              max={2035}
              required={status !== "professional"}
              defaultValue={values.gradYear ?? ""}
              error={error("gradYear")}
            />
          </div>
        )}

        <Input label="College or university" optional name="college" autoComplete="organization" maxLength={150} defaultValue={values.college ?? ""} error={error("college")} />
      </Group>

      {registering && !invited && (
        <Group title="Your team">
          <Input
            label="Team code"
            optional
            name="teamCode"
            maxLength={14}
            placeholder="HOL-XXXXXX"
            autoCapitalize="characters"
            autoComplete="off"
            className="font-mono tracking-widest uppercase"
            defaultValue={teamCode}
            error={error("teamCode")}
            hint="Got one from a teammate? Enter it to join their team. You can also do this later."
          />
        </Group>
      )}

      {registering && (
        <Checkbox name="consent" required error={error("consent")}>
          I agree that Hack On-Line may use these details to run the hackathon and contact me, as described in the{" "}
          <Link href="/privacy" target="_blank" className="text-brand-cyan underline underline-offset-4">privacy notice</Link>.
        </Checkbox>
      )}

      <FormMessage state={state} />
      <SubmitButton pending={pending} className="w-full">
        {registering ? "Complete registration" : "Save changes"}
      </SubmitButton>
    </form>
      </Panel>
    </div>
  );
}
