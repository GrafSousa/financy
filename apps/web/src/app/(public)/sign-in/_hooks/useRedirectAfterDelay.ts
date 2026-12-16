import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import type { SignInDestination } from '../_lib/sign-in-state';

/** Keeps the success state on screen for a moment, then navigates. */
export function useRedirectAfterDelay(delayMs: number) {
  const router = useRouter();
  const [destination, setDestination] = useState<SignInDestination | null>(
    null,
  );

  useEffect(() => {
    if (!destination) return;

    const timer = setTimeout(() => router.replace(destination), delayMs);

    return () => clearTimeout(timer);
  }, [destination, delayMs, router]);

  return setDestination;
}
