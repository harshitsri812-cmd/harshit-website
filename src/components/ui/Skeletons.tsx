export function MovieCardSkeleton() {
  return (
    <div className="aspect-[2/3] rounded-xl overflow-hidden bg-ink-100 border border-white/5">
      <div className="w-full h-full skeleton" />
    </div>
  );
}

export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {[...Array(count)].map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CarouselSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="min-w-[160px] sm:min-w-[180px] aspect-[2/3] rounded-xl bg-ink-100 skeleton" />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="h-[70vh] w-full bg-ink-100 skeleton" />
  );
}

export function DetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="h-[50vh] w-full rounded-2xl bg-ink-100 skeleton" />
      <div className="h-10 w-2/3 rounded-lg bg-ink-100 skeleton" />
      <div className="h-4 w-full rounded bg-ink-100 skeleton" />
      <div className="h-4 w-3/4 rounded bg-ink-100 skeleton" />
    </div>
  );
}
