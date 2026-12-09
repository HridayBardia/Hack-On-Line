"use client";

import { addJuror, assignTeams, remindTeam, removeAssignment, removeJuror, updateSlot } from "@/app/admin/judging/actions";
import { Checkbox, FormMessage, Input, Select, SubmitButton, useFormAction } from "@/components/ui/form";
import { ROUNDS } from "@/lib/judging";
import type { FormState } from "@/lib/validation";

export function AddJurorForm() {
  const { state, pending, formProps } = useFormAction(addJuror);
  return (
    <form {...formProps}>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Input label="Juror name" name="name" required maxLength={100} />
        <Input label="Their Google email" name="email" type="email" required />
        <SubmitButton pending={pending}>Add juror</SubmitButton>
      </div>
      <FormMessage state={state} className="mt-3" />
    </form>
  );
}

export function AssignForm({
  jurors,
  teams,
}: {
  jurors: { email: string; name: string }[];
  teams: { id: string; name: string; members: number }[];
}) {
  const { state, pending, formProps } = useFormAction(assignTeams);

  if (!jurors.length || !teams.length) {
    return <p className="text-text-muted">Add a juror, and wait for at least one team, before assigning.</p>;
  }

  return (
    <form {...formProps} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select label="Juror" name="juror" required defaultValue="">
          <option value="" disabled>Choose a juror</option>
          {jurors.map((j) => (
            <option key={j.email} value={j.email}>{j.name}</option>
          ))}
        </Select>
        <Select label="Round" name="round" required defaultValue="1">
          {ROUNDS.map((r) => (
            <option key={r.id} value={r.id}>{r.name} ({r.when})</option>
          ))}
        </Select>
        <Input label="First slot starts (IST)" name="startsAt" type="datetime-local" required defaultValue="2027-02-27T18:00" className="[color-scheme:dark]" />
        <Input label="Minutes per team" name="minutes" type="number" min={5} max={180} required defaultValue={15} />
        <div className="sm:col-span-2">
          <Input label="Meeting link" name="meetingLink" type="url" required placeholder="https://meet.google.com/abc-defg-hij" />
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">Teams (slots follow this order, back to back)</legend>
        <div className="grid max-h-64 gap-x-4 overflow-y-auto border border-white/10 bg-background p-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <label key={team.id} className="flex min-h-11 items-center gap-3 text-sm text-foreground">
              <input type="checkbox" name="teams" value={team.id} className="size-5 shrink-0 accent-brand-green" />
              <span className="break-words">{team.name} <span className="text-text-muted">({team.members})</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <Checkbox name="notify">Email each team its time and meeting link</Checkbox>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Assign slots</SubmitButton>
    </form>
  );
}

/** A text button for a server action. Asks first when `confirm` is given. */
export function ConfirmAction({ action, confirm, label = "Remove", danger = true }: { action: () => Promise<FormState>; confirm?: string; label?: string; danger?: boolean }) {
  const { state, pending, formProps } = useFormAction(action);
  return (
    <form
      action={formProps.action}
      onSubmit={(event) => {
        if (!confirm || window.confirm(confirm)) formProps.onSubmit(event);
        else event.preventDefault();
      }}
    >
      <button type="submit" disabled={pending} className={`min-h-11 cursor-pointer text-sm underline underline-offset-4 disabled:opacity-50 ${danger ? "text-danger-soft" : "text-brand-cyan"}`}>
        {label}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function RemoveJuror({ email, name }: { email: string; name: string }) {
  return <ConfirmAction action={removeJuror.bind(null, email)} confirm={`Remove ${name}? Their assignments and scores are deleted.`} />;
}

export function RemoveAssignment({ id, team }: { id: string; team: string }) {
  return <ConfirmAction action={removeAssignment.bind(null, id)} confirm={`Remove this slot for ${team}? Its score is deleted.`} />;
}


export function RemindTeam({ id }: { id: string }) {
  return <ConfirmAction action={remindTeam.bind(null, id)} confirm="Email this team its time and meeting link again?" label="Remind" danger={false} />;
}

/** Edits one slot in place: time, length and meeting link (each team can have its own). */
export function EditSlot({ id, startsAtIst, minutes, meetingLink }: { id: string; startsAtIst: string; minutes: number; meetingLink: string }) {
  const { state, pending, formProps } = useFormAction(updateSlot.bind(null, id));
  return (
    <details className="group">
      <summary className="min-h-11 cursor-pointer list-none py-2 text-sm text-brand-cyan underline underline-offset-4">Edit</summary>
      <form {...formProps} className="mt-2 w-72 space-y-3 border border-white/10 bg-background p-3">
        <Input label="Starts (IST)" name="startsAt" type="datetime-local" required defaultValue={startsAtIst} className="[color-scheme:dark]" />
        <Input label="Minutes" name="minutes" type="number" min={5} max={180} required defaultValue={minutes} />
        <Input label="Meeting link" name="meetingLink" type="url" required defaultValue={meetingLink} />
        <Checkbox name="notify">Email the team the change</Checkbox>
        <FormMessage state={state} />
        <SubmitButton pending={pending}>Save</SubmitButton>
      </form>
    </details>
  );
}