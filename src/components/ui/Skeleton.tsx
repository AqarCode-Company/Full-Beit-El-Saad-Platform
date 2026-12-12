import type { HTMLAttributes } from 'react';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rect' | 'circle';
}

export function Skeleton({
  variant = 'rect',
  className = '',
  ...props
}: SkeletonProps) {
  const baseRadius =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'text'
        ? 'rounded-md h-3.5'
        : 'rounded-xl';

  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${baseRadius} ${className}`}
      {...props}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-3 flex flex-col"
    >
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F2ECE1] dark:bg-[#14110F]">
        <Skeleton className="w-full h-full rounded-none" />
        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <Skeleton className="w-9 h-9 rounded-xl" />
          <Skeleton className="w-9 h-9 rounded-xl" />
        </div>
      </div>

      <div className="px-2 pt-4 pb-2 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Skeleton variant="text" className="w-20 h-2.5" />
            <Skeleton variant="text" className="w-16 h-2.5" />
          </div>
          <Skeleton variant="text" className="w-4/5 h-5" />
          <Skeleton variant="text" className="w-2/3 h-4" />
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E4DDD0]/70 dark:border-[#342D27]">
          <Skeleton variant="text" className="w-24 h-5" />
          <Skeleton className="w-24 h-8 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CollectionCardSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-3.5"
    >
      <div
        className={`${wide ? 'aspect-[16/9]' : 'aspect-[4/3]'} rounded-xl overflow-hidden bg-[#F2ECE1] dark:bg-[#14110F] mb-4`}
      >
        <Skeleton className="w-full h-full rounded-none" />
      </div>
      <div className="px-1.5 pb-1 space-y-2">
        {wide && <Skeleton variant="text" className="w-16 h-3" />}
        <Skeleton variant="text" className="w-3/4 h-6" />
        <Skeleton variant="text" className="w-full h-3.5" />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-12" aria-busy="true">
      <div className="flex items-center justify-between gap-4">
        <Skeleton variant="text" className="w-32 h-4" />
        <div className="flex items-center gap-2">
          <Skeleton className="w-28 h-8 rounded-xl" />
          <Skeleton className="w-20 h-8 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <Skeleton variant="text" className="w-56 h-3" />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-6">
          <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-5">
            <Skeleton variant="text" className="w-36 h-3" />
            <Skeleton variant="text" className="w-5/6 h-9" />
            <Skeleton variant="text" className="w-32 h-6" />
          </div>
          <div className="space-y-2">
            <Skeleton variant="text" className="w-full h-3.5" />
            <Skeleton variant="text" className="w-11/12 h-3.5" />
            <Skeleton variant="text" className="w-3/4 h-3.5" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="w-28 h-9 rounded-xl" />
            <Skeleton className="w-28 h-9 rounded-xl" />
          </div>
          <div className="flex gap-3 pt-2">
            <Skeleton className="flex-1 h-11 rounded-xl" />
            <Skeleton className="flex-1 h-11 rounded-xl" />
            <Skeleton className="w-11 h-11 rounded-xl" />
          </div>
          <div className="space-y-3 pt-2 border-t border-[#E4DDD0] dark:border-[#342D27]">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="flex justify-between gap-4 py-1.5">
                <Skeleton variant="text" className="w-24 h-3.5" />
                <Skeleton variant="text" className="w-40 h-3.5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export function OrderCardSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center gap-3">
              <Skeleton variant="text" className="w-28 h-4" />
              <Skeleton variant="text" className="w-24 h-3.5" />
            </div>
            <Skeleton variant="text" className="w-3/4 h-4" />
            <Skeleton variant="text" className="w-1/2 h-3" />
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Skeleton variant="text" className="w-24 h-5" />
            <Skeleton className="w-28 h-9 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrackingTimelineSkeleton() {
  return (
    <div
      aria-busy="true"
      className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
        <div className="space-y-2">
          <Skeleton variant="text" className="w-44 h-4" />
          <Skeleton variant="text" className="w-60 h-3" />
        </div>
        <Skeleton variant="text" className="w-24 h-5" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className="rounded-xl p-3.5 border border-[#E4DDD0] dark:border-[#342D27] space-y-2.5"
          >
            <div className="flex items-center gap-2.5">
              <Skeleton className="w-7 h-7 rounded-lg" />
              <Skeleton variant="text" className="w-20 h-3.5" />
            </div>
            <Skeleton variant="text" className="w-full h-3" />
            <Skeleton variant="text" className="w-4/5 h-3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((kpi) => (
          <div
            key={kpi}
            className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-2.5"
          >
            <Skeleton variant="text" className="w-24 h-3" />
            <Skeleton variant="text" className="w-20 h-7" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((panel) => (
          <div
            key={panel}
            className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton variant="text" className="w-48 h-5" />
              <Skeleton variant="text" className="w-16 h-3" />
            </div>
            <div className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
              {[1, 2, 3].map((row) => (
                <div key={row} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <Skeleton variant="text" className="w-28 h-3.5" />
                    <Skeleton variant="text" className="w-44 h-3" />
                  </div>
                  <Skeleton variant="text" className="w-20 h-4" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageRouteSkeleton({ route = '/' }: { route?: string }) {
  if (route.startsWith('/products/')) {
    return <ProductDetailSkeleton />;
  }

  if (route === '/admin') {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10" aria-busy="true">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
            <Skeleton variant="text" className="w-28 h-3" />
            <Skeleton variant="text" className="w-36 h-7" />
            <div className="space-y-2 pt-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="w-full h-10 rounded-xl" />
              ))}
            </div>
          </aside>
          <div className="lg:col-span-9 space-y-8">
            <div className="flex items-center justify-between border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
              <Skeleton variant="text" className="w-36 h-4" />
              <Skeleton className="w-24 h-8 rounded-xl" />
            </div>
            <AdminOverviewSkeleton />
          </div>
        </div>
      </main>
    );
  }

  if (route === '/account' || route === '/track') {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10" aria-busy="true">
        <div className="flex items-center justify-between border-b border-[#E4DDD0] dark:border-[#342D27] pb-6">
          <div className="space-y-2">
            <Skeleton variant="text" className="w-44 h-3" />
            <Skeleton variant="text" className="w-56 h-9" />
          </div>
          <Skeleton className="w-24 h-9 rounded-xl" />
        </div>
        <Skeleton className="w-full h-28 rounded-2xl" />
        <OrderCardSkeleton count={3} />
      </main>
    );
  }

  if (route === '/collections' || route.startsWith('/collections/')) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12" aria-busy="true">
        <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-8">
          <Skeleton variant="text" className="w-32 h-3" />
          <Skeleton variant="text" className="w-72 h-11" />
          <Skeleton variant="text" className="w-96 max-w-full h-4" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <CollectionCardSkeleton key={i} wide />
          ))}
        </div>
      </main>
    );
  }

  if (route === '/shop') {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10" aria-busy="true">
        <div className="space-y-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-8">
          <Skeleton variant="text" className="w-64 h-11" />
          <Skeleton variant="text" className="w-96 max-w-full h-4" />
        </div>
        <Skeleton className="w-full h-32 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-12" aria-busy="true">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <Skeleton className="lg:col-span-5 h-[420px] rounded-2xl" />
        <Skeleton className="lg:col-span-7 h-[420px] rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}
