import type {ComponentProps} from 'react';
import {Checkbox as CheckboxPrimitive} from 'radix-ui';
import {cn} from '@/lib/utils';

// Round checkbox from the prototype: gray outline, brand fill with a white tick when checked.
function Checkbox({className, ...props}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-gray bg-white transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50',
        'data-[state=checked]:border-brand data-[state=checked]:bg-brand',
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="h-2.5 w-1.5 -translate-y-0.5 rotate-45 border-r-2 border-b-2 border-white"
      />
    </CheckboxPrimitive.Root>
  );
}

export {Checkbox};
