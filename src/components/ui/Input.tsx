import type {ComponentProps} from 'react';
import {cn} from '@/lib/utils';

// Shared field look (also used by Textarea). Error state is driven by `aria-invalid`.
const fieldClassName =
  'block w-full min-w-0 rounded border border-gray bg-white px-3 py-2.5 text-small text-primary transition-colors outline-none placeholder:text-tertiary focus:border-brand aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50';

function Input({className, type, ...props}: ComponentProps<'input'>) {
  return (
    <input type={type} data-slot="input" className={cn(fieldClassName, className)} {...props} />
  );
}

export {Input, fieldClassName};
