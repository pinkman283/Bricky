import { TableSkeleton } from '@/components/ui/table-skeleton';

export default function ReportsLoading() {
  return <TableSkeleton kpiCardsCount={4} columnsCount={6} rowsCount={8} />;
}
