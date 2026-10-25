import { TableSkeleton } from '@/components/ui/table-skeleton';

export default function TrialBalanceLoading() {
  return <TableSkeleton kpiCardsCount={1} columnsCount={7} rowsCount={10} />;
}
