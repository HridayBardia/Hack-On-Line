"use client";

import { addMentor, assignTeams, removeMentor, unassignTeam } from "@/app/admin/mentors/actions";
import { FormMessage, Input, Select, SubmitButton, useFormAction } from "@/components/ui/form";
import { ConfirmAction } from "./JudgingAdmin";

export function AddMentorForm() {
  const { state, pending, formProps } = useFormAction(addMentor);
  return (
    <form {...formProps}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Mentor name" name="name" required maxLength={100} />
        <Input label="Their Google email" name="email" type="email" required />
        <div className="sm:col-span-2">
          <Input label="Office-hours link" name="meetingLink" type="url" optional placeholder="https://meet.google.com/abc-defg-hij" hint="Their teams see this link in the portal." />
        </div>
      </div>
      <FormMessage state={state} className="mt-3" />
      <div className="mt-3"><SubmitButton pending={pending}>Add mentor</SubmitButton></div>
    </form>
  );
}

export function AssignMentorForm({
  mentors,
  teams,
}: {
  mentors: { email: string; name: string }[];
  teams: { id: string; name: string; members: number; mentor: string | null }[];
}) {
  const { state, pending, formProps } = useFormAction(assignTeams);

  if (!mentors.length || !teams.length) {
    return <p className="text-text-muted">Add a mentor, and wait for at least one team, before assigning.</p>;
  }

  return (
    <form {...formProps} className="space-y-4">
      <Select label="Mentor" name="mentor" required defaultValue="">
        <option value="" disabled>Choose a mentor</option>
        {mentors.map((m) => (
          <option key={m.email} value={m.email}>{m.name}</option>
        ))}
      </Select>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">Teams (a team that already has a mentor moves to this one)</legend>
        <div className="grid max-h-64 gap-x-4 overflow-y-auto border border-white/10 bg-background p-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <label key={team.id} className="flex min-h-11 items-center gap-3 text-sm text-foreground">
              <input type="checkbox" name="teams" value={team.id} className="size-5 shrink-0 accent-brand-green" />
              <span className="break-words">
                {team.name} <span className="text-text-muted">({team.members}{team.mentor ? `, ${team.mentor}` : ""})</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Assign teams</SubmitButton>
    </form>
  );
}

export function RemoveMentor({ email, name }: { email: string; name: string }) {
  return <ConfirmAction action={removeMentor.bind(null, email)} confirm={`Remove ${name}? Their teams will have no mentor.`} />;
}

export function UnassignTeam({ teamId, team }: { teamId: string; team: string }) {
  return <ConfirmAction action={unassignTeam.bind(null, teamId)} confirm={`Take ${team} off its mentor?`} label="Unassign" />;
}
