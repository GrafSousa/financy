import { useEffect, useState } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';

export function useRedirectAfterDelay<T extends Route>(delayMs: number) {
  const router = useRouter();
  const [destination, setDestination] = useState<T | null>(null);

  useEffect(() => {
    if (!destination) return;

    const timer = setTimeout(() => router.replace(destination), delayMs);

    return () => clearTimeout(timer);
  }, [destination, delayMs, router]);

  return setDestination;
}
