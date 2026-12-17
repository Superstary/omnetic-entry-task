import type {ComponentProps} from 'react';
import IconSpinner from '@/assets/icons/icon-spinner.svg?react';
import {cn} from '@/lib/utils';

// shadcn/ui Spinner, drawing the Lucide "loader" icon from src/assets/icons instead of lucide-react.
// The caller gives it a translated `aria-label`.
function Spinner({className, ...props}: ComponentProps<'svg'>) {
  return (
    <IconSpinner
      data-slot="spinner"
      role="status"
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  );
}

export {Spinner};
