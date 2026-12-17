import type {ComponentProps} from 'react';
import {Label as LabelPrimitive} from 'radix-ui';
import {cn} from '@/lib/utils';

type LabelProps = ComponentProps<typeof LabelPrimitive.Root> & {
  required?: boolean;
};

function Label({className, required, children, ...props}: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('mb-1 block text-xs leading-normal', className)}
      {...props}
    >
      {required && (
        <span className="text-danger" aria-hidden="true">
          *{' '}
        </span>
      )}
      {children}
    </LabelPrimitive.Root>
  );
}

export {Label};
