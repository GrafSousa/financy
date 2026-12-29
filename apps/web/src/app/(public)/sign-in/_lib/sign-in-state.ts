import { isHttpError } from '@/services/http/http-error';

export type { AuthFormStatus as SignInStatus } from '../../_lib/piggy-mood';
export type SignInAlert = 'credentials' | 'locked' | 'network';
export type SignInField = 'email' | 'password';
export type SignInDestination = '/dashboard' | '/confirm-email';

export type SignInErrorOutcome =
  | { type: 'alert'; alert: SignInAlert }
  | { type: 'redirect'; destination: SignInDestination };

/** Maps a failed sign-in request to what the screen shows next. */
export function getSignInErrorOutcome(error: unknown): SignInErrorOutcome {
  if (!isHttpError(error) || error.status >= 500) {
    return { type: 'alert', alert: 'network' };
  }

  // Right password, e-mail not confirmed yet.
  if (error.status === 403) {
    return { type: 'redirect', destination: '/confirm-email' };
  }

  if (error.status === 429) return { type: 'alert', alert: 'locked' };

  return { type: 'alert', alert: 'credentials' };
}
