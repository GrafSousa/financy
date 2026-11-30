import { DynamicIcon, IconName } from 'lucide-react/dynamic';
import { tv, VariantProps } from 'tailwind-variants';

const categoryIconVariants = tv({
  base: 'size-10 rounded-lg flex items-center justify-center',
  variants: {
    color: {
      'green-base': 'bg-tag-green-bg text-tag-green-icon',
      'blue-base': 'bg-tag-blue-bg text-tag-blue-icon',
      'purple-base': 'bg-tag-purple-bg text-tag-purple-icon',
      'pink-base': 'bg-tag-pink-bg text-tag-pink-icon',
      'red-base': 'bg-tag-red-bg text-tag-red-icon',
      'orange-base': 'bg-tag-orange-bg text-tag-orange-icon',
      'yellow-base': 'bg-tag-yellow-bg text-tag-yellow-icon',
    },
  },
});

type CategoryIconVariants = VariantProps<typeof categoryIconVariants>;

type CategoryIconProps = CategoryIconVariants & {
  name: IconName;
};

export function CategoryIcon({ color, name, ...rest }: CategoryIconProps) {
  return (
    <div className={categoryIconVariants({ color })}>
      <DynamicIcon name={name} size={16} {...rest} />
    </div>
  );
}
