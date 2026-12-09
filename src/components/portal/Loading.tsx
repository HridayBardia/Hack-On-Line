/** Shown inside the frame the moment a menu item is clicked, while the page loads. */
export function Loading() {
  return (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading</span>
      <div className="h-11 w-64 max-w-full bg-white/10" />
      <div className="mt-4 h-5 w-96 max-w-full bg-white/6" />
      <div className="panel mt-8 h-56" />
      <div className="panel mt-5 h-40" />
    </div>
  );
}
