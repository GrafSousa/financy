import type { PiggyMood } from '@/components/piggy';

export type AuthFormStatus = 'idle' | 'loading' | 'success' | 'error';

const GAZE_LENGTH = 28;

interface MoodInput {
  status: AuthFormStatus;
  watching: boolean;
  showPassword: boolean;
}

export function getPiggyMood({
  status,
  watching,
  showPassword,
}: MoodInput): PiggyMood {
  if (status !== 'idle') return status;
  if (showPassword) return 'shy';
  if (watching) return 'watching';

  return 'idle';
}

/** 0 → 1 as the text grows, so the mascot reads along the field. */
export function getGaze(text: string) {
  return Math.min(text.length, GAZE_LENGTH) / GAZE_LENGTH;
}
