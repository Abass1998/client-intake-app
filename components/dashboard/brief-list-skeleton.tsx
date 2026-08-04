export function BriefListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="h-4 w-3/5 rounded bg-muted" />
            <div className="h-6 w-20 rounded-full bg-muted" />
          </div>
          <div className="mb-2 h-3 w-2/5 rounded bg-muted/70" />
          <div className="mb-4 h-3 w-1/3 rounded bg-muted/70" />
          <div className="flex gap-2">
            <div className="h-9 flex-1 rounded-lg bg-muted" />
            <div className="h-9 flex-1 rounded-lg bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}