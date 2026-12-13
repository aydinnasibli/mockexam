import { Skeleton, SkeletonScreen } from '@/components/ui/Skeleton';

/**
 * The kabinet's loading screen, in the shape every kabinet page shares: the
 * header band, then cards on the surface-2 band. `cards` sets how many card
 * blocks to draw; `rail` adds the overview's side column.
 */
export default function DashSkeleton({
  label,
  cards = 3,
  rail = false,
}: {
  label: string;
  cards?: number;
  rail?: boolean;
}) {
  return (
    <SkeletonScreen className="flex flex-1 flex-col" label={label}>
      <div className="border-b border-rule">
        <div className="shell flex flex-col gap-3 py-8 lg:py-10">
          <Skeleton className="h-3.5 w-32 rounded-sm bg-surface-3" />
          <Skeleton className="h-9 w-80 max-w-full rounded-sm bg-surface-3" />
          <Skeleton className="h-4 w-64 max-w-full rounded-sm bg-surface-3" />
        </div>
      </div>
      <div className="flex-1 bg-surface-2 py-8 lg:py-10">
        <div className={`shell grid items-start gap-6 ${rail ? 'xl:grid-cols-12' : ''}`}>
          <div className={`flex flex-col gap-6 ${rail ? 'xl:col-span-8' : 'max-w-4xl'}`}>
            {Array.from({ length: cards }).map((_, i) => (
              <div key={i} className="rounded-lg border border-rule bg-surface p-6">
                <Skeleton className="h-4 w-40 rounded-sm bg-surface-3" />
                <Skeleton className="mt-4 h-3.5 w-full rounded-sm bg-surface-3" />
                <Skeleton className="mt-2.5 h-3.5 w-2/3 rounded-sm bg-surface-3" />
              </div>
            ))}
          </div>
          {rail && (
            <div className="flex flex-col gap-6 xl:col-span-4">
              <div className="h-48 rounded-lg bg-primary/90" />
              <div className="h-56 rounded-lg border border-rule bg-surface" />
            </div>
          )}
        </div>
      </div>
    </SkeletonScreen>
  );
}
