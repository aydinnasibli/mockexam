import DashSkeleton from './DashSkeleton';

/** Skeleton for the kabinet overview. The sidebar stays interactive meanwhile. */
export default function DashboardLoading() {
  return <DashSkeleton label="Kabinet yüklənir" cards={3} rail />;
}
