export function AppShellSkeleton() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="h-20 animate-pulse rounded-md bg-white/10" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <IssueCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </main>
  );
}

export function IssueCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-white/10 bg-white/[0.04]">
      <div className="cover-ratio animate-pulse bg-white/10" />
      <div className="space-y-3 p-3">
        <div className="h-4 animate-pulse rounded bg-white/10" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="h-6 w-20 animate-pulse rounded bg-white/10" />
      </div>
    </div>
  );
}
