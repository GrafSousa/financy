'use client';

import { tv } from 'tailwind-variants';

import { usePiggy } from '@/hooks/usePiggy';

export type PiggyMood =
  | 'idle'
  | 'watching'
  | 'shy'
  | 'loading'
  | 'error'
  | 'success';

interface PiggyProps {
  mood?: PiggyMood;
  gaze?: number;
  attempt?: number;
  className?: string;
}

const piggy = tv({
  slots: {
    root: 'piggy-shadow block overflow-visible',
    body: '',
    pupil: 'origin-fill-center',
  },
  variants: {
    motion: {
      float: { body: 'animate-float' },
      shakeA: { body: 'animate-shake-a' },
      shakeB: { body: 'animate-shake-b' },
      bounce: { body: 'animate-bounce' },
    },
    pupils: {
      blink: { pupil: 'animate-blink' },
      scan: { pupil: 'animate-scan' },
    },
  },
});

export function Piggy({
  mood = 'idle',
  gaze = 0,
  attempt = 0,
  className,
}: PiggyProps) {
  const { ref, motion, pupils, eyesOpen, cheekOpacity, pupilTransform } =
    usePiggy({ mood, gaze, attempt });

  const styles = piggy({ motion, pupils });

  return (
    <div className={styles.body()} data-mood={mood}>
      <svg
        ref={ref}
        viewBox='-4 -10 128 116'
        aria-hidden='true'
        focusable='false'
        className={styles.root({ className })}
      >
        {/* Tail */}
        <path
          className='animate-wag origin-fill-left stroke-piggy-line'
          d='M 101 62 q 10 -2 7 -11 q -2 -5 -6 -1'
          fill='none'
          strokeWidth='3'
          strokeLinecap='round'
        />
        {/* Feet */}
        <rect
          className='fill-piggy-feet'
          x='38'
          y='86'
          width='11'
          height='14'
          rx='4'
        />
        <rect
          className='fill-piggy-feet'
          x='71'
          y='86'
          width='11'
          height='14'
          rx='4'
        />
        {/* Ears */}
        <path
          className='animate-ear origin-fill-bottom fill-piggy-body stroke-piggy-line'
          d='M 32 42 L 38 20 L 54 34 Z'
          strokeWidth='2.5'
          strokeLinejoin='round'
        />
        <path
          className='animate-ear origin-fill-bottom fill-piggy-body stroke-piggy-line animate-delay-150'
          d='M 88 42 L 82 20 L 66 34 Z'
          strokeWidth='2.5'
          strokeLinejoin='round'
        />
        {/* Body, coin slot and snout */}
        <ellipse
          className='fill-piggy-body stroke-piggy-outline'
          cx='60'
          cy='62'
          rx='42'
          ry='34'
          strokeWidth='2.5'
        />
        <rect
          className='fill-piggy-slot'
          x='50'
          y='29'
          width='20'
          height='5'
          rx='2.5'
        />
        <ellipse
          className='fill-piggy-snout stroke-piggy-snout-line'
          cx='60'
          cy='72'
          rx='13'
          ry='9'
          strokeWidth='2.5'
        />
        <ellipse
          className='fill-piggy-ink'
          cx='55'
          cy='72'
          rx='2'
          ry='3'
          opacity='0.7'
        />
        <ellipse
          className='fill-piggy-ink'
          cx='65'
          cy='72'
          rx='2'
          ry='3'
          opacity='0.7'
        />
        {/* Cheeks (transparent in Sóbria) */}
        <ellipse
          className='fill-piggy-cheek'
          cx='32'
          cy='66'
          rx='5.5'
          ry='3.2'
          opacity={cheekOpacity}
        />
        <ellipse
          className='fill-piggy-cheek'
          cx='88'
          cy='66'
          rx='5.5'
          ry='3.2'
          opacity={cheekOpacity}
        />

        {eyesOpen && (
          <g>
            {[44, 76].map((cx) => (
              <g key={cx} transform={`translate(${cx} 55)`}>
                <g transform={pupilTransform}>
                  <g className={styles.pupil()}>
                    <circle className='fill-piggy-ink' r='4.8' />
                    <circle
                      className='fill-piggy-glint'
                      cx='-1.6'
                      cy='-1.6'
                      r='1.5'
                    />
                  </g>
                </g>
              </g>
            ))}
            <path
              className='stroke-piggy-ink'
              d='M 56 86 Q 60 90 64 86'
              fill='none'
              strokeWidth='2.4'
              strokeLinecap='round'
            />
          </g>
        )}

        {mood === 'shy' && (
          <g>
            <path
              className='stroke-piggy-ink'
              d='M 38 55 Q 44 60 50 55'
              fill='none'
              strokeWidth='2.4'
              strokeLinecap='round'
            />
            <path
              className='stroke-piggy-ink'
              d='M 70 55 Q 76 60 82 55'
              fill='none'
              strokeWidth='2.4'
              strokeLinecap='round'
            />
            {/* Hooves covering the eyes */}
            <g className='animate-hoof'>
              <ellipse
                className='fill-piggy-feet'
                cx='44'
                cy='57'
                rx='10.5'
                ry='7.5'
              />
              <ellipse
                className='fill-piggy-feet'
                cx='76'
                cy='57'
                rx='10.5'
                ry='7.5'
              />
              <path
                className='stroke-piggy-hoof-line'
                d='M 44 50.5 L 44 56 M 76 50.5 L 76 56'
                strokeWidth='1.6'
                strokeLinecap='round'
                opacity='0.7'
              />
            </g>
            <path
              className='stroke-piggy-ink'
              d='M 55 87 Q 57.5 85 60 87 Q 62.5 89 65 87'
              fill='none'
              strokeWidth='2.2'
              strokeLinecap='round'
            />
          </g>
        )}

        {mood === 'error' && (
          <g>
            <circle className='fill-piggy-ink' cx='44' cy='56' r='3' />
            <circle className='fill-piggy-ink' cx='76' cy='56' r='3' />
            <path
              className='stroke-piggy-ink'
              d='M 49 46 L 39 43'
              strokeWidth='2.5'
              strokeLinecap='round'
            />
            <path
              className='stroke-piggy-ink'
              d='M 71 46 L 81 43'
              strokeWidth='2.5'
              strokeLinecap='round'
            />
            <ellipse
              className='fill-piggy-ink'
              cx='60'
              cy='88'
              rx='2.8'
              ry='3.4'
            />
            {/* A coin jumps out, and a drop of sweat */}
            <g className='animate-popout'>
              <circle
                className='fill-piggy-coin stroke-piggy-coin-line'
                cx='88'
                cy='16'
                r='7'
                strokeWidth='2'
              />
              <path
                className='stroke-piggy-coin-line'
                d='M 88 12.8 L 88 19.1'
                strokeWidth='1.8'
                strokeLinecap='round'
              />
            </g>
            <path
              className='fill-piggy-tear'
              d='M 106 36 Q 112 44 106 48 Q 100 44 106 36 Z'
            />
          </g>
        )}

        {mood === 'success' && (
          <g>
            <path
              className='stroke-piggy-ink'
              d='M 38 57 Q 44 49 50 57'
              fill='none'
              strokeWidth='2.6'
              strokeLinecap='round'
            />
            <path
              className='stroke-piggy-ink'
              d='M 70 57 Q 76 49 82 57'
              fill='none'
              strokeWidth='2.6'
              strokeLinecap='round'
            />
            <path className='fill-piggy-ink' d='M 53 85 Q 60 95 67 85 Z' />
            {/* A coin drops into the slot, with sparkles */}
            <g className='animate-coindrop'>
              <circle
                className='fill-piggy-coin stroke-piggy-coin-line'
                cx='60'
                cy='4'
                r='8'
                strokeWidth='2'
              />
              <path
                className='stroke-piggy-coin-line'
                d='M 60 0.4 L 60 7.6'
                strokeWidth='1.8'
                strokeLinecap='round'
              />
            </g>
            <path
              className='animate-twinkle origin-fill-center fill-piggy-spark'
              d='M 18 24 Q 18 30 24 30 Q 18 30 18 36 Q 18 30 12 30 Q 18 30 18 24 Z'
            />
            <path
              className='animate-twinkle origin-fill-center fill-piggy-spark animate-delay-400'
              d='M 104 85 Q 104 90 109 90 Q 104 90 104 95 Q 104 90 99 90 Q 104 90 104 85 Z'
            />
            <path
              className='animate-twinkle origin-fill-center fill-piggy-spark animate-delay-800'
              d='M 100 10 Q 100 14 104 14 Q 100 14 100 18 Q 100 14 96 14 Q 100 14 100 10 Z'
            />
          </g>
        )}
      </svg>
    </div>
  );
}
