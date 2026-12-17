import type {ComponentProps} from 'react';
import {cva, type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';

const alertVariants = cva('rounded-lg px-3 py-2 text-center text-xs leading-normal', {
  variants: {
    variant: {
      info: 'bg-brand/10 text-primary',
      danger: 'border border-danger bg-white text-danger',
    },
  },
  defaultVariants: {
    variant: 'info',
  },
});

type AlertProps = ComponentProps<'div'> & VariantProps<typeof alertVariants>;

function Alert({className, variant, ...props}: AlertProps) {
  return (
    <div
      data-slot="alert"
      role={variant === 'danger' ? 'alert' : 'note'}
      className={cn(alertVariants({variant}), className)}
      {...props}
    />
  );
}

export {Alert};
