import { GithubIcon } from '@/components/icons/github-icon';
import { GoogleIcon } from '@/components/icons/google-icon';

const providers = [
  { name: 'Google', Icon: GoogleIcon },
  { name: 'GitHub', Icon: GithubIcon },
] as const;

export function SocialSignIn() {
  return (
    <div className='flex gap-3'>
      {providers.map(({ name, Icon }) => (
        <button
          key={name}
          type='button'
          aria-label={`Continuar com ${name}`}
          title={`Continuar com ${name}`}
          className='flex size-12 cursor-pointer items-center justify-center rounded-field border border-border bg-surface-2 text-text transition-all outline-none hover:bg-hair focus-visible:ring-3 focus-visible:ring-focus-ring'
        >
          <Icon size={20} />
        </button>
      ))}
    </div>
  );
}
