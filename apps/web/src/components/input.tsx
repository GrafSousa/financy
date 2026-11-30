import { ComponentProps } from 'react';
import { Field } from '@base-ui/react/field';
import { tv, VariantProps } from 'tailwind-variants';

export const inputVariants = tv({
  base: 'font-sans font-normal transition-all',
  slots: {
    root: 'flex flex-col w-full gap-2',
    content: [
      'px-3 py-3.5 gap-3 inline-flex items-center rounded-field border border-border bg-surface-2 focus-within:border-accent focus-within:ring-3 focus-within:ring-focus-ring',
    ],
    label: [
      'font-medium text-sm leading-5 text-text',
      'data-focused:text-accent data-filled:text-text data-invalid:text-danger',
    ],
    input: [
      'w-full text-text outline-none text-base leading-4 placeholder:text-placeholder',
      'disabled:cursor-not-allowed',
    ],
    prefix: [
      'text-placeholder',
      'data-focused:text-accent data-filled:text-text data-invalid:text-danger',
    ],
    suffix: 'text-text',
    helper: 'text-xs text-muted leading-4',
  },
});

type InputRootProps = Field.Root.Props & VariantProps<typeof inputVariants>;

function InputRoot({ className, ...rest }: InputRootProps) {
  const { root } = inputVariants();

  return (
    <Field.Root
      className={(state) =>
        root({
          className:
            typeof className === 'function' ? className(state) : className,
        })
      }
      {...rest}
    />
  );
}

type InputContentProps = ComponentProps<'div'> &
  VariantProps<typeof inputVariants>;

function InputContent(props: InputContentProps) {
  const { content } = inputVariants();

  return <div className={content()} {...props} />;
}

type InputLabelProps = Field.Label.Props & VariantProps<typeof inputVariants>;

function InputLabel(props: InputLabelProps) {
  const { label } = inputVariants();

  return <Field.Label className={label()} {...props} />;
}

type InputControlProps = Field.Control.Props;

function InputControl(props: InputControlProps) {
  const { input } = inputVariants();

  return <Field.Control className={input()} {...props} />;
}

type InputPrefixProps = Field.Item.Props & VariantProps<typeof inputVariants>;

function InputPrefix(props: InputPrefixProps) {
  const { prefix } = inputVariants();

  return <Field.Item className={prefix()} {...props} />;
}

type InputSuffixProps = Field.Item.Props & VariantProps<typeof inputVariants>;

function InputSuffix(props: InputSuffixProps) {
  const { suffix } = inputVariants();

  return <Field.Item className={suffix()} {...props} />;
}

type InputHelperTextProps = Field.Description.Props;

function InputHelperText({ className, ...rest }: InputHelperTextProps) {
  const { helper } = inputVariants();

  return (
    <Field.Description
      className={(state) =>
        helper({
          className:
            typeof className === 'function' ? className(state) : className,
        })
      }
      {...rest}
    />
  );
}

export const Input = {
  Root: InputRoot,
  Content: InputContent,
  Prefix: InputPrefix,
  Suffix: InputSuffix,
  Control: InputControl,
  Label: InputLabel,
  HelperText: InputHelperText,
};
