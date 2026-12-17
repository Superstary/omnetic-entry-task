import type {ComponentProps} from 'react';
import {Avatar as AvatarPrimitive} from 'radix-ui';
import {cn} from '@/lib/utils';

function Avatar({className, ...props}: ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn('relative flex size-6 shrink-0 overflow-hidden rounded-full', className)}
      {...props}
    />
  );
}

function AvatarFallback({className, ...props}: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center bg-brand text-xs text-white',
        className
      )}
      {...props}
    />
  );
}

export {Avatar, AvatarFallback};
