import { BottomNav } from './_components/bottom-nav';
import { Header } from './_components/header';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='min-h-screen flex flex-col'>
      <Header />
      <main className='flex-1 flex flex-col min-w-0 bg-bg px-4 pt-4.5 pb-bottom-nav md:p-12'>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
