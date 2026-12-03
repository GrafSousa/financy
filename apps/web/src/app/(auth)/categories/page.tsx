import { CategoryContent } from './_components/category-content';
import { CreateCategoryDialog } from './_components/create-category-dialog';

export default function CategoriesPage() {
  return (
    <div className='flex-1 gap-4 grid grid-cols-app grid-rows-page md:gap-6'>
      <div className='col-span-12 flex flex-row flex-wrap items-center justify-between gap-4'>
        <div className='min-w-0'>
          <h1 className='text-title-sm text-text font-bold md:text-2xl'>
            Categorias
          </h1>
          <h2 className='hidden text-muted leading-6 text-base md:block'>
            Organize suas transações por categorias
          </h2>
        </div>

        <CreateCategoryDialog />
      </div>

      <CategoryContent />
    </div>
  );
}
