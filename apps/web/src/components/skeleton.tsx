import { tv, VariantProps } from 'tailwind-variants';

const skeletonVariants = tv({
  base: 'animate-shimmer bg-linear-to-r from-skeleton via-skeleton-hi to-skeleton bg-size-[200%_100%] pointer-events-none',
  variants: {
    rounded: {
      sm: 'rounded-sm',
      lg: 'rounded-lg',
      full: 'rounded-full',
    },
  },
  defaultVariants: {
    rounded: 'sm',
  },
});

type SkeletonProps = React.ComponentProps<'div'> &
  VariantProps<typeof skeletonVariants>;

export function Skeleton({ className, rounded, ...rest }: SkeletonProps) {
  return <div className={skeletonVariants({ className, rounded })} {...rest} />;
}
