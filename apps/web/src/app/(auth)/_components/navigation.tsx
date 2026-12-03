'use client';

import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { twMerge } from 'tailwind-merge';
import { NavLink } from './nav-link';

interface NavItem {
  href: Route;
  label: string;
  mobileLabel: string;
}

export const navItems = [
  { href: '/dashboard', label: 'Dashboard', mobileLabel: 'Início' },
  { href: '/', label: 'Transações', mobileLabel: 'Transações' },
  { href: '/categories', label: 'Categorias', mobileLabel: 'Categorias' },
] as const satisfies readonly NavItem[];

export type NavHref = (typeof navItems)[number]['href'];

interface NavigationProps {
  className?: string;
}

export function Navigation({ className }: NavigationProps) {
  const pathName = usePathname();

  return (
    <nav className={twMerge('inline-flex items-center gap-5', className)}>
      {navItems.map((item) => {
        const active = item.href === pathName;

        return (
          <NavLink
            key={item.href}
            href={item.href}
            variant={active ? 'active' : 'default'}
            aria-current={active ? 'page' : undefined}
          >
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
