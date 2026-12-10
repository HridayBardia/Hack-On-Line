/**
 * A Pac-Man eating a row of dots. Pure CSS, so it starts moving before any script loads.
 * With reduced motion it stands still and only the label shows progress.
 */
export function PacmanLoader({ label = "Loading", size = "md", className = "" }: { label?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`pacman-loader pacman-${size} ${className}`}>
      <div aria-hidden="true" className="pacman-stage">
        <span className="pacman" />
        <span className="pacman-dots">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className={i % 4 === 3 ? "pacman-dot pacman-pellet" : "pacman-dot"} />
          ))}
        </span>
      </div>
      <p className="pacman-label">
        {label}
        <span aria-hidden="true" className="pacman-ellipsis" />
      </p>
    </div>
  );
}

/** Fills the space a page would take, centred, for route loading screens. */
export function PacmanPage({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[60dvh] w-full items-center justify-center">
      <PacmanLoader label={label} size="lg" />
    </div>
  );
}
