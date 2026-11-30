import { tv, VariantProps } from 'tailwind-variants';

export const buttonVariants = tv({
  base: [
    'w-full items-center justify-center inline-flex whitespace-nowrap rounded-button cursor-pointer gap-2',
    'whitespace-nowrap font-medium leading-6 font-sans',
    'transition-all outline-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
    // 'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
  ],
  variants: {
    variant: {
      solid: [
        'bg-accent text-accent-text hover:brightness-110 shadow-primary',
        'focus-within:ring-2 focus-visible:ring-focus-ring',
      ],
      outline: [
        'bg-transparent text-text border border-border hover:bg-hair',
        'focus-within:ring-2 focus-visible:ring-focus-ring',
      ],
      ghost: [
        'border-none',
        'hover:bg-hair shadow-none',
        'focus-within:ring-2 focus-visible:ring-focus-ring',
      ],
    },
    size: {
      md: 'text-base px-4 py-3',
      sm: 'text-sm px-3 py-2',
    },
  },
  defaultVariants: {
    variant: 'solid',
    size: 'md',
  },
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;

type ButtonProps = React.ComponentProps<'button'> & ButtonVariants;

export function Button(props: ButtonProps) {
  const { variant, size, className, type = 'button', ...rest } = props;

  return (
    <button
      data-slot='button'
      type={type}
      className={buttonVariants({
        size,
        variant,
        className,
      })}
      {...rest}
    />
  );
}
