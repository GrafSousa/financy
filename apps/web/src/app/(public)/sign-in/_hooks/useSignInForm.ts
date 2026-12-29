import { FocusEvent, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { AuthenticateUserRequest } from '@financy/contracts';

import { useCreateSession } from '@/hooks/useAuthApi';
import { signInMessages } from '../_lib/messages';
import { signInResolver } from '../_lib/sign-in-resolver';
import {
  getSignInErrorOutcome,
  SignInAlert,
  SignInDestination,
  SignInField,
  SignInStatus,
} from '../_lib/sign-in-state';
import { useRedirectAfterDelay } from '../../_hooks/useRedirectAfterDelay';
import { getGaze, getPiggyMood } from '../../_lib/piggy-mood';

const SUCCESS_DELAY_MS = 1200;

export function useSignInForm() {
  const { mutate } = useCreateSession();
  const redirect = useRedirectAfterDelay<SignInDestination>(SUCCESS_DELAY_MS);

  const [status, setStatus] = useState<SignInStatus>('idle');
  const [alert, setAlert] = useState<SignInAlert | null>(null);
  const [focused, setFocused] = useState<SignInField | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const {
    register,
    handleSubmit,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<AuthenticateUserRequest>({
    resolver: signInResolver,
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { email: '', password: '' },
  });

  const email = useWatch({ control, name: 'email' });

  function handleTyping(field: SignInField) {
    clearErrors(field);
    setAlert(null);
    setStatus((current) => (current === 'error' ? 'idle' : current));
  }

  function registerField(field: SignInField) {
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

  function fail(nextAlert: SignInAlert | null) {
    setAlert(nextAlert);
    setStatus('error');
    setAttempt((count) => count + 1);
  }

  function succeed(destination: SignInDestination) {
    setStatus('success');
    redirect(destination);
  }

  function submit(data: AuthenticateUserRequest) {
    setAlert(null);
    setStatus('loading');

    mutate(data, {
      onSuccess: () => succeed('/dashboard'),
      onError: (error) => {
        const outcome = getSignInErrorOutcome(error);

        if (outcome.type === 'redirect') {
          succeed(outcome.destination);
          return;
        }

        fail(outcome.alert);
      },
    });
  }

  const formAlert =
    alert === 'credentials' || alert === 'locked'
      ? signInMessages[alert]
      : null;

  return {
    emailField: registerField('email'),
    passwordField: registerField('password'),
    errors,
    onSubmit: handleSubmit(submit, () => fail(null)),
    formAlert,
    networkAlert: alert === 'network' ? signInMessages.network : null,
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isBusy: status === 'loading' || status === 'success',
    showPassword,
    togglePassword,
    piggy: {
      mood: getPiggyMood({
        status,
        watching: focused === 'email',
        showPassword,
      }),
      gaze: getGaze(email),
      attempt,
    },
  };
}
