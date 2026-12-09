"use client";

import { joinTeam } from "@/app/portal/actions";
import { FormMessage, SubmitButton, useFormAction } from "@/components/ui/form";

/** Shown when someone already registered opens a join link. Joining needs a click. */
export function JoinFromLink({ code }: { code: string }) {
  const { state, pending, formProps } = useFormAction(joinTeam);
  return (
    <form {...formProps} className="mt-5 flex flex-wrap items-center gap-3 border border-brand-cyan/30 bg-brand-cyan/5 p-4">
      <input type="hidden" name="code" value={code} />
      <p className="flex-1 text-sm text-brand-cyan-soft">
        You opened a join link for team code <span className="font-mono">{code}</span>.
      </p>
      <SubmitButton pending={pending}>Join this team</SubmitButton>
      <FormMessage state={state} className="w-full" />
    </form>
  );
}
