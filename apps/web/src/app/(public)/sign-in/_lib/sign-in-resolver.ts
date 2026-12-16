import { zodResolver } from '@hookform/resolvers/zod';
import { authenticateUserSchema } from '@financy/contracts';

import { signInMessages } from './messages';

export const signInResolver = zodResolver(authenticateUserSchema, {
  error: (issue) => {
    if (issue.path?.[0] !== 'email') return signInMessages.passwordRequired;
    if (issue.input) return signInMessages.emailInvalid;

    return signInMessages.emailRequired;
  },
});
