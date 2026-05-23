export function SkeletonHero() {
  return <div className="h-72 w-full animate-pulse rounded-[2rem] bg-white/10" />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-bg-card p-4">
      <div className="mb-4 h-40 animate-pulse rounded-3xl bg-white/10" />
      <div className="mb-3 h-4 w-2/3 animate-pulse rounded bg-white/10" />
      <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
    </div>
  );
}

export function SkeletonList() {
  return (
    <div className="space-y-4">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}
