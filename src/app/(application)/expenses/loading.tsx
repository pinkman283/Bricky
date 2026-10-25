import { TableSkeleton } from '@/components/ui/table-skeleton';

export default function ExpensesLoading() {
  return <TableSkeleton kpiCardsCount={4} columnsCount={7} rowsCount={8} />;
}
