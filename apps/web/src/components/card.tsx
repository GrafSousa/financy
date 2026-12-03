import { tv } from 'tailwind-variants';

export const cardVariants = tv({
  base: 'border border-hair rounded-card shadow-card bg-surface p-6',
});

type CardProps = React.ComponentProps<'div'>;

export function Card({ className, ...rest }: CardProps) {
  return <div className={cardVariants({ className })} {...rest} />;
}
