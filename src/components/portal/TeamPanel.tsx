"use client";

import { Check, Copy, Link2, Mail, Plus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { createTeam, joinTeam, leaveTeam, removeMember, resetCode, revokeInvite, sendInvite } from "@/app/portal/actions";
import { FormMessage, Input, SubmitButton, useFormAction } from "@/components/ui/form";
import { TEAM_MAX } from "@/lib/event";
import type { FormState } from "@/lib/validation";
import { Panel } from "./AppShell";
import { Avatar } from "./Avatar";

export type TeamView = {
  name: string;
  code: string;
  leaderId: string;
  members: { userId: string; name: string; email: string }[];
  invites: { id: string; email: string; expired: boolean }[];
};

export function TeamPanel({ team, userId, open }: { team: TeamView | null; userId: string; open: boolean }) {
  if (!team) return <NoTeam open={open} />;

  const leader = team.leaderId === userId;
  const openSeats = TEAM_MAX - team.members.length;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1.25fr_1fr]">
      <Panel title="Members" aside={<span className="font-mono text-sm text-brand-cyan">{team.members.length}/{TEAM_MAX} members</span>}>
        <ul className="space-y-2">
          {team.members.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/4 p-3">
              <Avatar name={member.name} />
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words text-foreground">
                  {member.name}
                  {member.userId === userId && <span className="font-normal text-text-muted"> (you)</span>}
                </p>
                <p className="text-sm break-all text-text-muted">{member.email}</p>
              </div>
              {member.userId === team.leaderId && (
                <span className="chamfer bg-brand-green/15 px-3 py-1 text-xs font-semibold text-brand-green">Leader</span>
              )}
              {leader && open && member.userId !== userId && (
                <ActionLink action={removeMember.bind(null, member.userId)} confirm={`Remove ${member.name} from the team?`} label="Remove" danger />
              )}
            </li>
          ))}
          {Array.from({ length: openSeats }, (_, i) => (
            <li key={i} className="flex items-center gap-3 border border-dashed border-white/15 p-3 text-sm text-text-muted">
              <span className="grid size-10 place-items-center"><Plus className="size-4" aria-hidden="true" /></span>
              Open seat
            </li>
          ))}
        </ul>

        {open && (
          <div className="mt-4">
            <ActionLink
              action={leaveTeam}
              confirm={team.members.length === 1 ? "Leave? You are the only member, so the team will be deleted." : "Leave this team?"}
              label="Leave team"
              danger
            />
          </div>
        )}
      </Panel>

      <div className="space-y-5">
        <TeamCode code={team.code} canReset={leader && open} />

        {open && openSeats > 0 && (
          <Panel title="Invite by email">
            <InviteForm />
          </Panel>
        )}

        {team.invites.length > 0 && (
          <Panel title="Waiting to join" tone="info">
            <ul className="divide-y divide-white/10">
              {team.invites.map((invite) => (
                <li key={invite.id} className="flex flex-wrap items-center gap-x-3">
                  <Mail className="size-4 text-brand-cyan" aria-hidden="true" />
                  <span className="min-w-0 flex-1 py-3 text-sm break-all text-foreground">
                    {invite.email}
                    {invite.expired && <span className="block text-danger-soft">Expired. Send it again.</span>}
                  </span>
                  <ActionLink action={revokeInvite.bind(null, invite.id)} label="Cancel" />
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}

function TeamCode({ code, canReset }: { code: string; canReset: boolean }) {
  const [copied, setCopied] = useState("");

  const copy = async (what: "code" | "link") => {
    const text = what === "code" ? code : `${window.location.origin}/register?code=${code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      window.prompt("Copy this:", text);
    }
  };

  return (
    <Panel title="Team code" tone="go">
      <p className="chamfer bg-black/50 px-3 py-5 text-center font-mono text-3xl font-bold tracking-[0.18em] break-all text-brand-green sm:text-4xl">
        {code}
      </p>
      <p className="mt-3 text-sm text-text-muted">Teammates enter it when they register, or on their Team page.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => copy("code")} className="btn btn-primary">
          {copied === "code" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied === "code" ? "Copied" : "Copy code"}
        </button>
        <button type="button" onClick={() => copy("link")} className="btn btn-secondary">
          {copied === "link" ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
          {copied === "link" ? "Copied" : "Copy join link"}
        </button>
      </div>
      {canReset && (
        <div className="mt-2">
          <ActionLink action={resetCode} confirm="Make a new code? The old one stops working." label="Make a new code" />
        </div>
      )}
    </Panel>
  );
}

function InviteForm() {
  const { state, pending, formProps } = useFormAction(sendInvite);
  return (
    <form {...formProps} noValidate>
      <Input
        label="Invite a teammate by email"
        name="email"
        type="email"
        autoComplete="off"
        placeholder="teammate@example.com"
        required
        error={state.fieldErrors?.email?.[0]}
        hint="We email them a link to join your team."
      />
      <FormMessage state={state} className="mt-2" />
      <SubmitButton pending={pending} className="mt-4 w-full">Send invite</SubmitButton>
    </form>
  );
}

function NoTeam({ open }: { open: boolean }) {
  const create = useFormAction(createTeam);
  const join = useFormAction(joinTeam);

  return (
    <div className="grid items-stretch gap-5 md:grid-cols-2">
      <Panel tone="go" className="flex flex-col">
        <UserPlus className="size-9 text-brand-green" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-foreground">Start a team</h2>
        <p className="mt-2 mb-6 text-text-muted">You get a code to share, and you lead the team.</p>
        <form {...create.formProps}>
          <Input label="New team name" name="name" required maxLength={40} error={create.state.fieldErrors?.name?.[0]} />
          <FormMessage state={create.state} className="mt-2" />
          <SubmitButton pending={create.pending} className="mt-4 w-full">Create team</SubmitButton>
        </form>
      </Panel>

      <Panel tone="info">
        <Users className="size-9 text-brand-cyan" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-foreground">Join a team</h2>
        <p className="mt-2 mb-6 text-text-muted">
          {open ? "Ask your teammate for the code on their Team page." : "Joining is closed because the hackathon has started."}
        </p>
        {open && (
          <form {...join.formProps}>
            <Input
              label="Join with a team code"
              name="code"
              required
              maxLength={14}
              placeholder="HOL-XXXXXX"
              autoCapitalize="characters"
              autoComplete="off"
              className="font-mono tracking-widest uppercase"
            />
            <FormMessage state={join.state} className="mt-2" />
            <SubmitButton pending={join.pending} variant="secondary" className="mt-4 w-full">Join team</SubmitButton>
          </form>
        )}
      </Panel>
    </div>
  );
}

function ActionLink({
  action,
  label,
  confirm,
  danger,
}: {
  action: (state: FormState) => Promise<FormState>;
  label: string;
  confirm?: string;
  danger?: boolean;
}) {
  const { state, pending, formProps } = useFormAction(action);
  return (
    <form
      action={formProps.action}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
        else formProps.onSubmit(event);
      }}
    >
      <button
        type="submit"
        disabled={pending}
        className={`min-h-11 cursor-pointer text-sm underline underline-offset-4 disabled:opacity-50 ${
          danger ? "text-danger-soft hover:text-danger" : "text-text-muted hover:text-foreground"
        }`}
      >
        {pending ? "Please wait…" : label}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
