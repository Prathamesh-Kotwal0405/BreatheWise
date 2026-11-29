export function LoadingSkeleton({ className = 'h-24 w-full' }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard data">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <LoadingSkeleton className="h-48 lg:col-span-2" />
        <LoadingSkeleton className="h-48" />
      </div>
      <LoadingSkeleton className="h-72" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-44" />
      </div>
    </div>
  );
}
