interface AuthCardRootProps {
  children: React.ReactNode;
  mascot?: React.ReactNode;
}

function AuthCardRoot({ children, mascot }: AuthCardRootProps) {
  return (
    <div
      className={
        mascot
          ? 'relative mt-20 w-full max-w-auth-sm md:mt-25 md:max-w-auth'
          : 'relative w-full max-w-auth-sm md:max-w-auth'
      }
    >
      {mascot && (
        <div className='absolute -top-19.5 left-1/2 z-10 w-29.5 -translate-x-1/2 md:-top-23 md:w-35'>
          {mascot}
        </div>
      )}

      <div
        data-spot
        className='auth-spot-border relative rounded-card p-px shadow-auth-card'
      >
        <div
          className={
            mascot
              ? 'auth-spot-fill grid grid-cols-4 gap-4 rounded-card px-6 pt-14 pb-7 sobria:backdrop-blur-lg md:px-9 md:pt-16 md:pb-8'
              : 'auth-spot-fill grid grid-cols-4 gap-4 rounded-card p-6 sobria:backdrop-blur-lg md:p-8'
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}

interface AuthCardHeaderProps {
  title: string;
  description: string;
}

function AuthCardHeader({ title, description }: AuthCardHeaderProps) {
  return (
    <div className='col-span-4 mb-2 flex flex-col items-center gap-1.5 text-center'>
      <h1 className='font-sans text-title-lg font-extrabold tracking-tight text-text sobria:text-title-sm sobria:font-semibold'>
        {title}
      </h1>

      <p className='font-sans text-base text-muted sobria:font-num sobria:text-caption sobria:leading-5'>
        {description}
      </p>
    </div>
  );
}

interface AuthCardDividerProps {
  label: string;
}

function AuthCardDivider({ label }: AuthCardDividerProps) {
  return (
    <div
      aria-hidden='true'
      className='flex w-full items-center gap-3 text-caption text-muted'
    >
      <span className='h-px flex-1 bg-hair' />
      {label}
      <span className='h-px flex-1 bg-hair' />
    </div>
  );
}

interface AuthCardFooterProps {
  children: React.ReactNode;
}

function AuthCardFooter({ children }: AuthCardFooterProps) {
  return (
    <div className='col-span-4 mt-4 flex w-full flex-col items-center gap-8'>
      <AuthCardDivider label='ou' />

      {children}
    </div>
  );
}

export const AuthCard = {
  Root: AuthCardRoot,
  Header: AuthCardHeader,
  Divider: AuthCardDivider,
  Footer: AuthCardFooter,
};
