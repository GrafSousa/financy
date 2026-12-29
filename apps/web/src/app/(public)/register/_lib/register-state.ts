import { isHttpError } from '@/services/http/http-error';

import { PASSWORD_MIN } from './register-schema';

export type RegisterAlert = 'rateLimited' | 'network' | 'failed';
export type RegisterField = 'name' | 'email' | 'password' | 'confirmPassword';
export type PasswordStrength = 'weak' | 'medium' | 'strong';

const STRONG_LENGTH = 20;

export function getRegisterAlert(error: unknown): RegisterAlert {
  if (!isHttpError(error) || error.status >= 500) return 'network';
  if (error.status === 429) return 'rateLimited';

  return 'failed';
}

export function getPasswordStrength(password: string): PasswordStrength | null {
  if (!password) return null;
  if (password.length < PASSWORD_MIN) return 'weak';
  if (password.length < STRONG_LENGTH) return 'medium';

  return 'strong';
}
