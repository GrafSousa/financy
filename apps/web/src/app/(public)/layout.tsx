import { Logo } from '@/components/logo';
import { AuthBackground } from './_components/auth-background';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <AuthBackground>
      <div className='flex min-h-screen w-full flex-col items-center gap-9 px-4 py-12 md:px-6'>
        <Logo className='h-6 w-auto text-accent md:h-7' />
        {children}
      </div>
    </AuthBackground>
  );
}
