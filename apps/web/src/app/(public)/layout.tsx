import Image from 'next/image';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className='flex flex-col gap-8 items-center justify-center min-h-screen w-full px-4 py-8'>
      <Image src='/logo.svg' width={134} height={32} alt='logo' />
      {children}
    </div>
  );
}
