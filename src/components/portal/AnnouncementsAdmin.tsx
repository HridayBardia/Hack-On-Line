"use client";

import { postAnnouncement, removeAnnouncement, togglePin } from "@/app/admin/announcements/actions";
import { Checkbox, FormMessage, Input, SubmitButton, useFormAction } from "@/components/ui/form";
import { ConfirmAction } from "./JudgingAdmin";

export function PostForm() {
  const { state, pending, formProps } = useFormAction(postAnnouncement);
  return (
    <form {...formProps} className="space-y-4">
      <Input label="Title" name="title" required minLength={3} maxLength={150} />
      <div>
        <label htmlFor="announcement-body" className="mb-1.5 block text-sm font-medium text-foreground">Message</label>
        <textarea
          id="announcement-body"
          name="body"
          required
          minLength={3}
          maxLength={5000}
          rows={6}
          className="w-full border border-white/12 border-b-white/30 bg-black/40 px-3.5 py-3 text-base text-foreground placeholder:text-text-muted/50 focus:border-brand-cyan focus:outline-2 focus:outline-brand-cyan/30"
        />
        <p className="mt-1.5 text-sm text-text-muted">Plain text. Blank lines start a new paragraph. Links are not clickable, so paste them in full.</p>
      </div>
      <div className="grid gap-1 sm:grid-cols-2">
        <Checkbox name="pinned">Pin to the top of everyone&apos;s portal</Checkbox>
        <Checkbox name="email">Also email everyone registered</Checkbox>
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Post announcement</SubmitButton>
    </form>
  );
}

export function AnnouncementControls({ id, title, pinned }: { id: string; title: string; pinned: boolean }) {
  return (
    <div className="flex gap-4">
      <ConfirmAction action={togglePin.bind(null, id, !pinned)} label={pinned ? "Unpin" : "Pin"} danger={false} />
      <ConfirmAction action={removeAnnouncement.bind(null, id)} confirm={`Delete “${title}”?`} label="Delete" />
    </div>
  );
}
