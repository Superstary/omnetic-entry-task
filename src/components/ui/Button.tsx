import type {ComponentProps} from 'react';
import {cva, type VariantProps} from 'class-variance-authority';
import {Slot} from 'radix-ui';
import {cn} from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 font-alt whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-white enabled:hover:bg-brand-hover',
        ghost: 'bg-gray text-primary enabled:hover:bg-gray-hover',
        danger: 'bg-gray text-danger enabled:hover:bg-gray-hover',
        plain: 'bg-transparent text-secondary enabled:hover:bg-gray',
      },
      size: {
        default: 'rounded-button px-5 py-2.5 text-small',
        icon: 'size-7 rounded-full text-small',
        compact: 'rounded-md px-2 py-0.5 text-lg leading-none',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({className, variant, size, asChild = false, ...props}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({variant, size}), className)}
      {...props}
    />
  );
}

export {Button, buttonVariants};
