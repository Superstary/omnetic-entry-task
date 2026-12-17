import type {ComponentProps} from 'react';
import {cn} from '@/lib/utils';
import {fieldClassName} from './Input';

function Textarea({className, ...props}: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClassName, 'min-h-24 resize-y', className)}
      {...props}
    />
  );
}

export {Textarea};
