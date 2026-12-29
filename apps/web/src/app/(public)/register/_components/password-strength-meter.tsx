import { tv } from 'tailwind-variants';

import { strengthLabels } from '../_lib/messages';
import type { PasswordStrength } from '../_lib/register-state';

const filledSegments: Record<PasswordStrength, number> = {
  weak: 1,
  medium: 2,
  strong: 3,
};

const segment = tv({
  base: 'h-1 flex-1 rounded-pill bg-hair transition-colors',
  variants: {
    strength: {
      weak: 'bg-danger',
      medium: 'bg-tag-yellow-icon',
      strong: 'bg-accent',
    },
  },
});

interface PasswordStrengthMeterProps {
  strength: PasswordStrength | null;
}

export function PasswordStrengthMeter({
  strength,
}: PasswordStrengthMeterProps) {
  return (
    <div className={strength ? 'flex flex-col gap-1.5' : 'sr-only'}>
      {strength && (
        <div aria-hidden='true' className='flex gap-1.5'>
          {[1, 2, 3].map((index) => (
            <span
              key={index}
              className={segment({
                strength:
                  index <= filledSegments[strength] ? strength : undefined,
              })}
            />
          ))}
        </div>
      )}

      <p aria-live='polite' className='text-caption text-muted'>
        {strength && `Força da senha: ${strengthLabels[strength]}`}
      </p>
    </div>
  );
}
