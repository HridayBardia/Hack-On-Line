import { PacmanLoader } from "@/components/common/PacmanLoader";

/** Shown inside the frame the moment a menu item is clicked, while the page loads. */
export function Loading() {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center">
      <PacmanLoader label="Loading" size="lg" />
    </div>
  );
}
