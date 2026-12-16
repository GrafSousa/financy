import { RefObject, useEffect, useState } from 'react';

const CENTER = { x: 0, y: 0 };
const REACH_DISTANCE = 240;

/**
 * Offset that follows the pointer anywhere on the page, up to `maxOffset` px.
 * Stays centered with "reduce motion" on and on devices without a pointer.
 */
export function usePointerGaze(
  ref: RefObject<Element | null>,
  maxOffset: number,
) {
  const [offset, setOffset] = useState(CENTER);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    function handleMove(event: PointerEvent) {
      if (!ref.current) return;

      const rect = ref.current.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height * 0.45);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / REACH_DISTANCE) * maxOffset;

      setOffset({ x: (dx / distance) * reach, y: (dy / distance) * reach });
    }

    function handleLeave() {
      setOffset(CENTER);
    }

    window.addEventListener('pointermove', handleMove);
    document.documentElement.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [ref, maxOffset]);

  return offset;
}
