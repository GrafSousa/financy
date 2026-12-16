'use client';

import { useEffect, useRef } from 'react';

interface AuthBackgroundProps {
  children: React.ReactNode;
}

export function AuthBackground({ children }: AuthBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !window.matchMedia('(hover: hover)').matches) return;

    function spots() {
      return element?.querySelectorAll<HTMLElement>('[data-spot]') ?? [];
    }

    function handleMove(event: PointerEvent) {
      for (const spot of spots()) {
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
        spot.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
      }
    }

    function handleLeave() {
      for (const spot of spots()) {
        spot.style.removeProperty('--pointer-x');
        spot.style.removeProperty('--pointer-y');
      }
    }

    window.addEventListener('pointermove', handleMove);
    document.documentElement.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      className='relative isolate min-h-screen w-full overflow-hidden'
    >
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10'
      >
        <div className='absolute -left-1/20 top-1/10 size-140 rounded-full bg-aurora-1 blur-aurora animate-drift-1' />
        <div className='absolute left-3/5 top-7/20 size-125 rounded-full bg-aurora-2 blur-aurora animate-drift-2' />
        <div className='absolute left-7/20 -top-3/20 size-110 rounded-full bg-aurora-3 blur-aurora animate-drift-3' />
        <div className='absolute left-7/10 -top-1/10 size-95 rounded-full bg-aurora-4 blur-aurora animate-drift-1' />
        <div data-spot className='auth-glow absolute inset-0' />
      </div>

      {children}
    </div>
  );
}
