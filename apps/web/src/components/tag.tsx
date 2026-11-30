import { tv, VariantProps } from 'tailwind-variants';

const tagVariants = tv({
  base: [
    'px-3 py-1 h-7 rounded-full flex items-center justify-center',
    'font-medium leading-5 text-sm',
  ],
  variants: {
    color: {
      'green-base': 'bg-tag-green-bg text-tag-green-text',
      'blue-base': 'bg-tag-blue-bg text-tag-blue-text',
      'purple-base': 'bg-tag-purple-bg text-tag-purple-text',
      'pink-base': 'bg-tag-pink-bg text-tag-pink-text',
      'red-base': 'bg-tag-red-bg text-tag-red-text',
      'orange-base': 'bg-tag-orange-bg text-tag-orange-text',
      'yellow-base': 'bg-tag-yellow-bg text-tag-yellow-text',
    },
  },
});

type TagVariants = VariantProps<typeof tagVariants>;

type TagProps = TagVariants &
  React.ComponentProps<'div'> & {
    title: string;
  };

export function Tag({ title, color, className, ...rest }: TagProps) {
  return (
    <div className={tagVariants({ color, className })} {...rest}>
      <span className='truncate'>{title}</span>
    </div>
  );
}
