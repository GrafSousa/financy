type CardProps = React.ComponentProps<'div'>;

export function Card({ className, ...rest }: CardProps) {
  return (
    <div
      className={`border border-hair rounded-card shadow-card bg-surface p-6 ${className}`}
      {...rest}
    />
  );
}
