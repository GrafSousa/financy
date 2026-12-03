'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpDown, House, Tag, type LucideIcon } from 'lucide-react';
import { tv } from 'tailwind-variants';

import { navItems, type NavHref } from './navigation';

const icons = {
  '/dashboard': House,
  '/': ArrowUpDown,
  '/categories': Tag,
} satisfies Record<NavHref, LucideIcon>;

const tab = tv(
  {
    base: 'flex flex-1 flex-col items-center justify-center gap-1 min-h-14 text-label',
    variants: {
      active: {
        true: 'text-accent font-semibold',
        false: 'text-muted font-medium',
      },
    },
  },
  {
    twMergeConfig: {
      extend: {
        classGroups: { 'font-size': [{ text: ['label', 'title-sm'] }] },
      },
    },
  },
);

export function BottomNav() {
  const pathName = usePathname();

  return (
    <nav
      aria-label='Principal'
      className='fixed inset-x-0 bottom-0 z-10 flex h-bottom-nav items-stretch border-t border-hair bg-surface px-2 pb-safe md:hidden'
    >
      {navItems.map((item) => {
        const active = item.href === pathName;
        const Icon = icons[item.href];

        return (
          <Link
            key={item.href}
            href={item.href}
            className={tab({ active })}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={22} aria-hidden='true' />
            {item.mobileLabel}
          </Link>
        );
      })}
    </nav>
  );
}
