import { TableSkeleton } from '@/components/ui/table-skeleton';

export default function ProjectsLoading() {
  return <TableSkeleton kpiCardsCount={3} columnsCount={6} rowsCount={6} />;
}
