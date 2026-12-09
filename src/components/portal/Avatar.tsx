import { cn } from "@/lib/utils";

/** Initials on a cut-corner tile. The colour comes from the name, so a person keeps theirs everywhere. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const parts = name.trim().split(/\s+/);
  const initials = `${parts[0]?.[0] ?? "?"}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toUpperCase();
  const green = Array.from(name).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2 === 0;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "chamfer grid size-10 shrink-0 place-items-center font-display text-sm font-bold text-black",
        green ? "bg-brand-green" : "bg-brand-cyan",
        className,
      )}
    >
      {initials}
    </span>
  );
}
