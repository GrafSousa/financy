'use client';

import Link from 'next/link';
import { Form as BaseForm } from '@base-ui/react/form';
import {
  Check,
  Clock,
  LoaderCircle,
  Lock,
  Mail,
  UserPlus,
  UserRound,
} from 'lucide-react';

import { AuthCard } from '../_components/auth-card';
import { PasswordToggle } from '../_components/password-toggle';
import { SocialSignIn } from '../_components/social-sign-in';
import { Button } from '@/components/button';
import { FormAlert } from '@/components/form-alert';
import { Input } from '@/components/input';
import { Piggy } from '@/components/piggy';
import { useRegisterForm } from './_hooks/useRegisterForm';
import { registerMessages } from './_lib/messages';
import { PASSWORD_MAX } from './_lib/register-schema';
import { PasswordStrengthMeter } from './_components/password-strength-meter';

export function RegisterForm() {
  const {
    nameField,
    emailField,
    passwordField,
    confirmPasswordField,
    errors,
    onSubmit,
    topAlert,
    bottomAlert,
    strength,
    isLoading,
    isSuccess,
    isBusy,
    showPassword,
    togglePassword,
    piggy,
  } = useRegisterForm();

  return (
    <AuthCard.Root mascot={<Piggy {...piggy} className='w-full' />}>
      <AuthCard.Header
        title='Criar conta'
        description='Comece a organizar suas finanças.'
      />

      <BaseForm
        id='register-form'
        noValidate
        className='col-span-4 flex w-full flex-col gap-4.5'
        onSubmit={onSubmit}
      >
        {topAlert && <FormAlert icon={Clock}>{topAlert}</FormAlert>}

        <Input.Root invalid={!!errors.name}>
          <Input.Label>Nome completo</Input.Label>
          <Input.Content>
            <Input.Prefix>
              <UserRound size={16} aria-hidden='true' />
            </Input.Prefix>
            <Input.Control
              autoComplete='name'
              aria-required='true'
              placeholder='Seu nome completo'
              {...nameField}
            />
          </Input.Content>

          {errors.name && <Input.Error>{errors.name.message}</Input.Error>}
        </Input.Root>

        <Input.Root invalid={!!errors.email}>
          <Input.Label>E-mail</Input.Label>
          <Input.Content>
            <Input.Prefix>
              <Mail size={16} aria-hidden='true' />
            </Input.Prefix>
            <Input.Control
              type='email'
              autoComplete='email'
              aria-required='true'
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
              autoComplete='new-password'
              aria-required='true'
              maxLength={PASSWORD_MAX}
              {...passwordField}
            />
            <Input.Suffix>
              <PasswordToggle visible={showPassword} onToggle={togglePassword} />
            </Input.Suffix>
          </Input.Content>

          {errors.password && (
            <Input.Error>{errors.password.message}</Input.Error>
          )}

          <Input.HelperText className='text-caption'>
              {registerMessages.passwordHelp}
            </Input.HelperText>

          <PasswordStrengthMeter strength={strength} />
        </Input.Root>

        <Input.Root invalid={!!errors.confirmPassword}>
          <Input.Label>Confirmar senha</Input.Label>
          <Input.Content>
            <Input.Prefix>
              <Lock size={16} aria-hidden='true' />
            </Input.Prefix>
            <Input.Control
              type={showPassword ? 'text' : 'password'}
              autoComplete='new-password'
              aria-required='true'
              maxLength={PASSWORD_MAX}
              placeholder='Repita a senha'
              {...confirmPasswordField}
            />
            <Input.Suffix>
              <PasswordToggle visible={showPassword} onToggle={togglePassword} />
            </Input.Suffix>
          </Input.Content>

          {errors.confirmPassword && (
            <Input.Error>{errors.confirmPassword.message}</Input.Error>
          )}
        </Input.Root>

        {bottomAlert && <FormAlert>{bottomAlert}</FormAlert>}

        <Button
          type='submit'
          form='register-form'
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
              Criando sua conta…
            </>
          )}
          {isSuccess && (
            <>
              <Check size={18} aria-hidden='true' />
              Conta criada!
            </>
          )}
          {!isBusy && (
            <>
              Criar conta
              <UserPlus size={18} aria-hidden='true' />
            </>
          )}
        </Button>

        <p role='status' className='sr-only'>
          {isLoading && 'Criando sua conta…'}
          {isSuccess && 'Conta criada!'}
        </p>

        <div className='flex flex-col items-center gap-3'>
          <AuthCard.Divider label='ou continuar com' />
          <SocialSignIn />
        </div>

        <p className='mt-1 text-center text-sm text-muted'>
          Já tem conta?{' '}
          <Link
            href='/sign-in'
            className='font-semibold text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-accent'
          >
            Fazer login
          </Link>
        </p>
      </BaseForm>
    </AuthCard.Root>
  );
}
