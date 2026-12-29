import { z } from 'zod';
import { createAccountSchema } from '@financy/contracts';

import { registerMessages as m } from './messages';

export const PASSWORD_MIN = 15;
export const PASSWORD_MAX = 128;

const passwordsSchema = z.object({
  password: z
    .string()
    .min(1, m.passwordRequired)
    .min(PASSWORD_MIN, m.passwordShort)
    .max(PASSWORD_MAX),
  confirmPassword: z.string().min(1, m.confirmRequired),
});

// Stricter than the shared contract, as the design asks; the API catches up later.
export const registerSchema = createAccountSchema
  .extend({
    name: z.string().trim().min(1, m.nameRequired).min(3, m.nameShort),
    email: z
      .string()
      .trim()
      .min(1, m.emailRequired)
      .pipe(z.email(m.emailInvalid)),
    ...passwordsSchema.shape,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: m.confirmMismatch,
    // Run even when other fields are invalid, as long as both passwords are filled in.
    when: (payload) => passwordsSchema.safeParse(payload.value).success,
  });

export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormData = z.output<typeof registerSchema>;
