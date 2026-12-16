import Link from 'next/link';

import { AuthCard } from '../_components/auth-card';

export default function ConfirmEmailPage() {
  return (
    <AuthCard.Root>
      <AuthCard.Header
        title='Confirme seu e-mail'
        description='Enviamos um link de confirmação para o seu e-mail.'
      />

      <p className='col-span-4 text-center text-sm text-muted'>
        <Link
          href='/sign-in'
          className='font-semibold text-accent hover:underline'
        >
          Voltar para o login
        </Link>
      </p>
    </AuthCard.Root>
  );
}
