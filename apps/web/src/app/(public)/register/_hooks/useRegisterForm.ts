import { FocusEvent, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useCreateAccount } from '@/hooks/useAccountsApi';
import { useRedirectAfterDelay } from '../../_hooks/useRedirectAfterDelay';
import {
  AuthFormStatus,
  getGaze,
  getPiggyMood,
} from '../../_lib/piggy-mood';
import { registerMessages } from '../_lib/messages';
import {
  RegisterFormData,
  RegisterFormInput,
  registerSchema,
} from '../_lib/register-schema';
import {
  getPasswordStrength,
  getRegisterAlert,
  RegisterAlert,
  RegisterField,
} from '../_lib/register-state';

const SUCCESS_DELAY_MS = 1200;

export function useRegisterForm() {
  const { mutate } = useCreateAccount();
  const redirect = useRedirectAfterDelay<'/confirm-email'>(SUCCESS_DELAY_MS);

  const [status, setStatus] = useState<AuthFormStatus>('idle');
  const [alert, setAlert] = useState<RegisterAlert | null>(null);
  const [focused, setFocused] = useState<RegisterField | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const {
    register,
    handleSubmit,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<RegisterFormInput, unknown, RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const [name, email, password] = useWatch({
    control,
    name: ['name', 'email', 'password'],
  });

  function handleTyping(field: RegisterField) {
    clearErrors(field);
    setAlert(null);
    setStatus((current) => (current === 'error' ? 'idle' : current));
  }

  function registerField(field: RegisterField) {
    const registered = register(field, {
      onChange: () => handleTyping(field),
    });

    return {
      ...registered,
      onFocus: () => setFocused(field),
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        setFocused(null);
        return registered.onBlur(event);
      },
    };
  }

  function togglePassword() {
    setShowPassword((state) => !state);
    // The mascot leaves the error mood, so it can cover or uncover its eyes.
    setStatus((current) => (current === 'error' ? 'idle' : current));
  }

  function fail(nextAlert: RegisterAlert | null) {
    setAlert(nextAlert);
    setStatus('error');
    setAttempt((count) => count + 1);
  }

  function submit({ name, email, password }: RegisterFormData) {
    setAlert(null);
    setStatus('loading');

    mutate(
      { name, email, password },
      {
        onSuccess: () => {
          setStatus('success');
          redirect('/confirm-email');
        },
        onError: (error) => fail(getRegisterAlert(error)),
      },
    );
  }

  const watching = focused === 'name' || focused === 'email';

  return {
    nameField: registerField('name'),
    emailField: registerField('email'),
    passwordField: registerField('password'),
    confirmPasswordField: registerField('confirmPassword'),
    errors,
    onSubmit: handleSubmit(submit, () => fail(null)),
    topAlert: alert === 'rateLimited' ? registerMessages.rateLimited : null,
    bottomAlert:
      alert === 'network' || alert === 'failed'
        ? registerMessages[alert]
        : null,
    strength: getPasswordStrength(password),
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isBusy: status === 'loading' || status === 'success',
    showPassword,
    togglePassword,
    piggy: {
      mood: getPiggyMood({ status, watching, showPassword }),
      gaze: getGaze(focused === 'name' ? name : email),
      attempt,
    },
  };
}
