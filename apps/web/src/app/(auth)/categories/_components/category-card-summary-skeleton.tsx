import { Card } from '@/components/card';
import { Skeleton } from '@/components/skeleton';

interface Props {
  className?: string;
}

export function CategoryCardSummarySkeleton({ className }: Props) {
  return (
    <Card
      className={`col-span-6 min-w-0 gap-3.5 p-3.5 grid grid-cols-icon items-start md:col-span-4 md:gap-4 md:p-6 md:h-26.5 ${className ?? ''}`}
    >
      <Skeleton className='size-6' />

      <div className='flex flex-col gap-2'>
        <Skeleton className='size-6' />
        <Skeleton className='h-3 w-1/2' />
      </div>
    </Card>
  );
}
