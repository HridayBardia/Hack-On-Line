import { Video } from "lucide-react";
import { roundName } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";

type SlotInfo = { round: number; startsAt: Date; minutes: number; meetingLink: string };

/** A judging slot as a ticket: the date stub, the time window and the button to join the call. */
export function Slot({ slot }: { slot: SlotInfo }) {
  const start = slot.startsAt.getTime();
  const [day, month] = formatDay(start).split(" ");
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
      <div className="chamfer grid size-18 shrink-0 place-content-center bg-brand-cyan text-center text-black">
        <span className="font-display text-3xl leading-none font-bold">{day}</span>
        <span className="text-sm font-semibold">{month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-semibold text-foreground">{roundName(slot.round)}</p>
        <p className="font-mono text-sm text-brand-cyan">
          {formatTime(start)} – {formatTime(start + slot.minutes * 60_000)} IST
        </p>
        <p className="text-sm text-text-muted">{slot.minutes} minutes</p>
      </div>
      <a href={slot.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary max-sm:w-full">
        <Video className="size-4" aria-hidden="true" />
        Join meeting
      </a>
    </div>
  );
}
