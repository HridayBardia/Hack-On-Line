"use client";

import { Plus, UserPlus, Users } from "lucide-react";
import { createTeam, joinTeam, leaveTeam, removeMember, resetCode } from "@/app/portal/actions";
import { PacmanLoader } from "@/components/common/PacmanLoader";
import { FormMessage, Input, SubmitButton, useFormAction } from "@/components/ui/form";
import { TEAM_MAX } from "@/lib/event";
import type { FormState } from "@/lib/validation";
import { Panel } from "./AppShell";
import { Avatar } from "./Avatar";
import { InviteCard } from "./InviteCard";

export type TeamView = {
  name: string;
  code: string;
  leaderId: string;
  members: { userId: string; name: string; email: string }[];
};

/** Invite comes first: it is what a new team leader needs right away. */
export function TeamPanel({ team, userId, open, base }: { team: TeamView | null; userId: string; open: boolean; base: string }) {
  if (!team) return <NoTeam open={open} />;

  const leader = team.leaderId === userId;
  const openSeats = TEAM_MAX - team.members.length;

  return (
    <div className="space-y-5">
      {open && openSeats > 0 && <InviteCard code={team.code} base={base} seatsLeft={openSeats} />}
      {open && openSeats === 0 && (
        <Panel tone="go">
          <p className="font-display text-xl font-bold text-foreground">Your team is full ({TEAM_MAX} of {TEAM_MAX}).</p>
        </Panel>
      )}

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
          <div className="mt-4 flex flex-wrap gap-x-6">
            {leader && (
              <ActionLink action={resetCode} confirm="Make a new code? The old code and link stop working." label="Make a new code" />
            )}
            <ActionLink
              action={leaveTeam}
              confirm={team.members.length === 1 ? "Leave? You are the only member, so the team will be deleted." : "Leave this team?"}
              label="Leave team"
              danger
            />
          </div>
        )}
      </Panel>
    </div>
  );
}

/** Two plain choices: make a team, or join one with a code. */
function NoTeam({ open }: { open: boolean }) {
  const create = useFormAction(createTeam);
  const join = useFormAction(joinTeam);

  return (
    <div className="grid items-stretch gap-5 md:grid-cols-2">
      <Panel tone="go" className="flex flex-col">
        <UserPlus className="size-9 text-brand-green" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-foreground">Start a team</h2>
        <p className="mt-2 mb-6 text-text-muted">Pick a name. You then get a code and link to send to your teammates. Building alone? Make a team of one.</p>
        <form {...create.formProps}>
          <Input label="Team name" name="name" required maxLength={40} error={create.state.fieldErrors?.name?.[0]} />
          <FormMessage state={create.state} className="mt-2" />
          <SubmitButton pending={create.pending} className="mt-4 w-full">Create team</SubmitButton>
        </form>
      </Panel>

      <Panel tone="info">
        <Users className="size-9 text-brand-cyan" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-foreground">Join a team</h2>
        <p className="mt-2 mb-6 text-text-muted">
          {open ? "Got a code from a teammate? Type it here. If they sent you a link, just open it." : "Joining is closed because the hackathon has started."}
        </p>
        {open && (
          <form {...join.formProps}>
            <Input
              label="Team code"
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
        {pending ? <PacmanLoader label="Please wait" size="sm" className="pacman-inline" /> : label}
      </button>
      <FormMessage state={state} />
    </form>
  );
}