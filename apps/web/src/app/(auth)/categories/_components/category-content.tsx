'use client';

import { Card } from '@/components/card';
import { ArrowUpDown, Tag, Utensils } from 'lucide-react';

import { CategoryCard } from './category-card';
import { useFetchCategories } from '@/hooks/useCategoryApi';
import { CategoryContentSkeleton } from './category-content-skeleton';

export const summaryCardClass =
  'col-span-6 min-w-0 gap-3.5 p-3.5 grid grid-cols-icon items-start md:col-span-4 md:gap-4 md:p-6 md:min-h-26.5';

export function CategoryContent() {
  const { categories, isPending } = useFetchCategories();

  if (isPending) {
    return <CategoryContentSkeleton />;
  }

  return (
    <>
      <Card className={summaryCardClass}>
        <Tag width={22} height={22} aria-hidden='true' />

        <div className='flex min-w-0 flex-col'>
          <span className='font-bold font-num leading-7 text-xl text-text md:leading-8 md:text-2xl'>
            {categories.length}
          </span>
          <span className='uppercase font-medium text-label text-muted md:text-xs md:leading-4'>
            Total de categorias
          </span>
        </div>
      </Card>

      <Card className={summaryCardClass}>
        <ArrowUpDown
          width={22}
          height={22}
          className='text-tag-purple-icon'
          aria-hidden='true'
        />

        <div className='flex min-w-0 flex-col'>
          <span className='font-bold font-num leading-7 text-xl text-text md:leading-8 md:text-2xl'>
            0
          </span>
          <span className='uppercase font-medium text-label text-muted md:text-xs md:leading-4'>
            Total de transações
          </span>
        </div>
      </Card>

      <Card className={`${summaryCardClass} hidden md:grid`}>
        <Utensils
          width={22}
          height={22}
          className='text-tag-blue-icon'
          aria-hidden='true'
        />

        <div className='flex min-w-0 flex-col'>
          <span className='font-bold font-num leading-8 text-2xl text-text'>
            0
          </span>
          <span className='uppercase font-medium text-xs text-muted leading-4'>
            Categoria mais utilizada
          </span>
        </div>
      </Card>

      <div className='col-span-12 grid grid-cols-1 gap-3 md:grid-cols-app md:gap-4'>
        {categories?.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </>
  );
}
