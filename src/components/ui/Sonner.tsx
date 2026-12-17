import type {ComponentProps} from 'react';
import {Toaster as Sonner} from 'sonner';

// shadcn/ui Sonner, styled with the design tokens (no theme switching in this app).
function Toaster(props: ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      position="top-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-2 rounded-lg border border-gray bg-white px-4 py-3 text-small text-primary shadow-lg',
          error: 'border-danger text-danger',
          title: 'font-alt',
          description: 'text-xs text-secondary',
        },
      }}
      {...props}
    />
  );
}

export {Toaster};
