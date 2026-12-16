'use client';

import Link from 'next/link';
import { Form as BaseForm } from '@base-ui/react/form';
import {
  Check,
  Eye,
  EyeClosed,
  LoaderCircle,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react';

import { AuthCard } from '../_components/auth-card';
import { SocialSignIn } from '../_components/social-sign-in';
import { Button } from '@/components/button';
import { FormAlert } from '@/components/form-alert';
import { Input } from '@/components/input';
import { Piggy } from '@/components/piggy';
import { useSignInForm } from './_hooks/useSignInForm';

export function SignInForm() {
  const {
    emailField,
    passwordField,
    errors,
    onSubmit,
    formAlert,
    networkAlert,
    isLoading,
    isSuccess,
    isBusy,
    showPassword,
    togglePassword,
    piggy,
  } = useSignInForm();

  return (
    <AuthCard.Root
      mascot={
        <Piggy {...piggy} className='w-full' />
      }
    >
      <AuthCard.Header
        title='Bem-vindo de volta'
        description='Entre para ver suas finanças.'
      />

      <BaseForm
        id='sign-in-form'
        noValidate
        className='col-span-4 flex w-full flex-col gap-4.5'
        onSubmit={onSubmit}
      >
        {formAlert && <FormAlert>{formAlert}</FormAlert>}

        <Input.Root invalid={!!errors.email}>
          <Input.Label>E-mail</Input.Label>
          <Input.Content>
            <Input.Prefix>
              <Mail size={16} aria-hidden='true' />
            </Input.Prefix>
            <Input.Control
              type='email'
              autoComplete='email'
              placeholder='nome@exemplo.com'
              {...emailField}
            />
          </Input.Content>

          {errors.email && <Input.Error>{errors.email.message}</Input.Error>}
        </Input.Root>

        <Input.Root invalid={!!errors.password}>
          <Input.Label>Senha</Input.Label>
          <Input.Content>
            <Input.Prefix>
              <Lock size={16} aria-hidden='true' />
            </Input.Prefix>

            <Input.Control
              type={showPassword ? 'text' : 'password'}
              autoComplete='current-password'
              placeholder='Sua senha'
              {...passwordField}
            />

            <Input.Suffix>
              <button
                type='button'
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={showPassword}
                className='-mr-1.5 flex size-touch cursor-pointer items-center justify-center rounded-button text-muted outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:size-9'
                onClick={togglePassword}
              >
                {showPassword ? (
                  <Eye size={18} aria-hidden='true' />
                ) : (
                  <EyeClosed size={18} aria-hidden='true' />
                )}
              </button>
            </Input.Suffix>
          </Input.Content>

          {errors.password && (
            <Input.Error>{errors.password.message}</Input.Error>
          )}
        </Input.Root>

        <div className='-mt-1.5 flex justify-end'>
          {/* The password recovery screen doesn't exist yet: the link is shown but doesn't navigate. */}
          <a
            href='#'
            onClick={(event) => event.preventDefault()}
            className='text-sm font-medium text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-accent'
          >
            Esqueci minha senha
          </a>
        </div>

        {networkAlert && <FormAlert>{networkAlert}</FormAlert>}

        <Button
          type='submit'
          form='sign-in-form'
          size='lg'
          aria-busy={isLoading}
          disabled={isBusy}
          className='disabled:opacity-100'
        >
          {isLoading && (
            <>
              <LoaderCircle
                size={16}
                aria-hidden='true'
                className='animate-spin'
              />
              Entrando…
            </>
          )}
          {isSuccess && (
            <>
              <Check size={18} aria-hidden='true' />
              Tudo certo
            </>
          )}
          {!isBusy && (
            <>
              Entrar
              <LogIn size={18} aria-hidden='true' />
            </>
          )}
        </Button>

        <p role='status' className='sr-only'>
          {isLoading && 'Entrando…'}
          {isSuccess && 'Tudo certo'}
        </p>

        <div className='flex flex-col items-center gap-3'>
          <AuthCard.Divider label='ou continuar com' />
          <SocialSignIn />
        </div>

        <p className='mt-1 text-center text-sm text-muted'>
          Ainda não tem conta?{' '}
          <Link
            href='/register'
            className='font-semibold text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-accent'
          >
            Criar conta
          </Link>
        </p>
      </BaseForm>
    </AuthCard.Root>
  );
}
