"use client";

import { accept } from "@/app/invite/[token]/actions";
import { FormMessage, SubmitButton, useFormAction } from "@/components/ui/form";

export function AcceptInvite({ token }: { token: string }) {
  const { state, pending, formProps } = useFormAction(accept.bind(null, token));
  return (
    <form {...formProps} className="mt-6">
      <SubmitButton pending={pending} className="w-full">Join team</SubmitButton>
      <FormMessage state={state} className="mt-3" />
    </form>
  );
}
