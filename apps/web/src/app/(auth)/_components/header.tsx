import Image from 'next/image';
import { Navigation } from './navigation';

export function Header() {
  return (
    <header className='flex w-full items-center justify-between h-14 px-4 border-b border-hair md:h-auto md:px-12 md:py-4'>
      <Image src='/logo.svg' width={100} height={24} alt='Financy' />

      <Navigation className='hidden md:inline-flex' />

      <div className='rounded-full bg-skeleton size-touch md:size-9' />
    </header>
  );
}
