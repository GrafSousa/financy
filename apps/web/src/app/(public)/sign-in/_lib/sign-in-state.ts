import type { PiggyMood } from '@/components/piggy';
import { isHttpError } from '@/services/http/http-error';

export type SignInStatus = 'idle' | 'loading' | 'success' | 'error';
export type SignInAlert = 'credentials' | 'locked' | 'network';
export type SignInField = 'email' | 'password';
export type SignInDestination = '/dashboard' | '/confirm-email';

export type SignInErrorOutcome =
  | { type: 'alert'; alert: SignInAlert }
  | { type: 'redirect'; destination: SignInDestination };

const EMAIL_GAZE_LENGTH = 28;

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

interface MoodInput {
  status: SignInStatus;
  focused: SignInField | null;
  showPassword: boolean;
}

export function getPiggyMood({
  status,
  focused,
  showPassword,
}: MoodInput): PiggyMood {
  if (status !== 'idle') return status;
  // Covers its eyes while the password is visible, with or without focus.
  if (showPassword) return 'shy';
  if (focused === 'email') return 'watching';

  return 'idle';
}

/** 0 → 1 as the e-mail grows, so the mascot reads along the field. */
export function getEmailGaze(email: string) {
  return Math.min(email.length, EMAIL_GAZE_LENGTH) / EMAIL_GAZE_LENGTH;
}
