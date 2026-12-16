import { useRef } from 'react';

import type { PiggyMood } from '@/components/piggy';
import { usePointerGaze } from './usePointerGaze';

export type PiggyMotion = 'float' | 'shakeA' | 'shakeB' | 'bounce';
export type PiggyPupils = 'blink' | 'scan';

interface Point {
  x: number;
  y: number;
}

interface UsePiggyInput {
  mood: PiggyMood;
  gaze: number;
  attempt: number;
}

const MAX_PUPIL_OFFSET = 4;
const OPEN_EYES_MOODS: PiggyMood[] = ['idle', 'watching', 'loading'];

function getMotion(mood: PiggyMood, attempt: number): PiggyMotion {
  // Alternating keeps the shake replaying on every failed attempt.
  if (mood === 'error') return attempt % 2 ? 'shakeA' : 'shakeB';
  if (mood === 'success') return 'bounce';

  return 'float';
}

function getPupil(mood: PiggyMood, gaze: number, pointer: Point): Point {
  if (mood === 'loading') return { x: 0, y: -0.5 * MAX_PUPIL_OFFSET };
  if (mood !== 'watching') return pointer;

  const progress = Math.min(Math.max(gaze, 0), 1);

  return {
    x: (-0.7 + 1.4 * progress) * MAX_PUPIL_OFFSET,
    y: 0.75 * MAX_PUPIL_OFFSET,
  };
}

export function usePiggy({ mood, gaze, attempt }: UsePiggyInput) {
  const ref = useRef<SVGSVGElement>(null);
  const pointer = usePointerGaze(ref, MAX_PUPIL_OFFSET);
  const pupil = getPupil(mood, gaze, pointer);

  return {
    ref,
    motion: getMotion(mood, attempt),
    pupils: (mood === 'loading' ? 'scan' : 'blink') as PiggyPupils,
    eyesOpen: OPEN_EYES_MOODS.includes(mood),
    cheekOpacity: mood === 'shy' ? 0.95 : 0.55,
    pupilTransform: `translate(${pupil.x.toFixed(1)} ${pupil.y.toFixed(1)})`,
  };
}
