"use client";

import { FileUp } from "lucide-react";
import { type ComponentProps, type FormEvent, type ReactNode, startTransition, useActionState, useId, useState } from "react";
import { PacmanLoader } from "@/components/common/PacmanLoader";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";

/**
 * Wraps a server action. Submitting through onSubmit stops React from clearing the
 * fields, so nobody has to retype after a validation error.
 */
export function useFormAction(action: (state: FormState, formData: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, {});
  const formProps = {
    action: dispatch,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      startTransition(() => dispatch(formData));
    },
  };
  return { state, pending, formProps };
}

const control =
  "w-full min-h-12 border border-white/12 border-b-white/30 bg-black/40 px-3.5 text-base text-foreground placeholder:text-text-muted/50 transition-colors hover:border-b-white/50 focus:border-brand-cyan focus:bg-brand-cyan/5 focus:outline-2 focus:outline-brand-cyan/30 disabled:border-dashed disabled:text-text-muted aria-invalid:border-danger [&>option]:bg-surface";

type FieldProps = { label: string; error?: string; hint?: string; optional?: boolean };

function Field({ id, label, error, hint, optional, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {optional && <span className="font-normal text-text-muted"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1.5 text-sm text-danger-soft">{error}</p>
      ) : (
        hint && <p id={`${id}-note`} className="mt-1.5 text-sm text-text-muted">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, optional, className, ...props }: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={cn(control, className)}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, error, hint, optional, className, children, ...props }: FieldProps & ComponentProps<"select">) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={cn(control, className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

export function Checkbox({ error, children, ...props }: { error?: string; children: ReactNode } & ComponentProps<"input">) {
  return (
    <div>
      <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed text-text-muted">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-brand-green" {...props} />
        <span>{children}</span>
      </label>
      {error && <p className="mt-1.5 text-sm text-danger-soft">{error}</p>}
    </div>
  );
}

/** The result of the last submit. Always in the page so screen readers announce changes. */
export function FormMessage({ state, className }: { state: FormState; className?: string }) {
  return (
    <p
      role="status"
      className={cn("text-sm", state.error ? "text-danger-soft" : "text-brand-green", !state.error && !state.message && "sr-only", className)}
    >
      {state.error ?? state.message}
    </p>
  );
}

export function SubmitButton({ pending, className, children, variant = "primary", ...props }: { pending: boolean; variant?: "primary" | "secondary" } & ComponentProps<"button">) {
  return (
    <button
      type="submit"
      disabled={pending || props.disabled}
      className={cn("btn disabled:cursor-wait disabled:opacity-60", variant === "primary" ? "btn-primary" : "btn-secondary", className)}
    >
      {pending ? <PacmanLoader label="Please wait" size="sm" className="pacman-inline" /> : children}
    </button>
  );
}

/** A file input drawn as a drop area. The real input covers it, so clicking, dropping and the keyboard all work. */
export function FileDrop({ prompt, onFile, ...props }: { prompt: string; onFile?: (file: File | undefined) => void } & ComponentProps<"input">) {
  const [name, setName] = useState("");
  return (
    <div className="relative flex min-h-36 flex-col items-center justify-center gap-2 border-2 border-dashed border-white/20 bg-black/30 p-5 text-center transition-colors focus-within:border-brand-cyan hover:border-brand-cyan/70">
      <FileUp className={cn("size-7", name ? "text-brand-green" : "text-brand-cyan")} aria-hidden="true" />
      <p className="font-medium break-all text-foreground">{name || prompt}</p>
      <p className="text-sm text-text-muted">{name ? "Ready. Drop another file to change it." : "Drop it here or click to choose."}</p>
      <input
        type="file"
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        onChange={(event) => {
          const file = event.target.files?.[0];
          setName(file?.name ?? "");
          onFile?.(file);
        }}
        {...props}
      />
    </div>
  );
}