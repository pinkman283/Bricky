import { TableSkeleton } from '@/components/ui/table-skeleton';

export default function BudgetsLoading() {
  return <TableSkeleton kpiCardsCount={3} columnsCount={7} rowsCount={6} />;
}
