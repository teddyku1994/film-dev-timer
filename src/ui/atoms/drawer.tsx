import {
  DrawerBackdrop,
  DrawerContent as DrawerContentPrimitive,
  DrawerTitle as DrawerTitlePrimitive,
} from '@ui-sdk/react/drawer';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export { Drawer, DrawerClose } from '@ui-sdk/react/drawer';

export const DrawerContent = ({ className, ...props }: ComponentProps<typeof DrawerContentPrimitive>) => (
  <>
    <DrawerBackdrop className="fixed inset-0 bg-overlay" />
    <DrawerContentPrimitive
      className={cn(
        'mx-auto flex max-h-[calc(100dvh-28px-env(safe-area-inset-top))] w-full max-w-page flex-col overflow-hidden rounded-t-sheet bg-card text-card-foreground outline-none',
        className,
      )}
      {...props}
    />
  </>
);

export const DrawerTitle = ({ className, ...props }: ComponentProps<typeof DrawerTitlePrimitive>) => (
  <DrawerTitlePrimitive
    className={cn('text-sheet-title leading-[1.12] font-title tracking-[-0.015em] wrap-anywhere', className)}
    {...props}
  />
);
