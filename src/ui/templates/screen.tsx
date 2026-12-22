import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export const Screen = ({ className, ...props }: ComponentProps<'main'>) => (
  <main
    className={cn(
      'relative mx-auto flex min-h-dvh max-w-page flex-col pt-[env(safe-area-inset-top)] pr-[calc(var(--spacing-gutter)+env(safe-area-inset-right))] pl-[calc(var(--spacing-gutter)+env(safe-area-inset-left))]',
      className,
    )}
    {...props}
  />
);

export const ScreenTitle = ({ className, children, ...props }: ComponentProps<'h1'>) => (
  <h1
    className={cn('px-1 text-title leading-[1.08] font-title tracking-[-0.02em] text-balance wrap-anywhere', className)}
    {...props}
  >
    {children}
  </h1>
);

export const TopBar = ({ className, ...props }: ComponentProps<'header'>) => (
  <header className={cn('-mx-3 flex min-h-14 items-center justify-between gap-2', className)} {...props} />
);

/** The main action stays under the thumb while the screen scrolls behind it. */
export const Dock = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'pointer-events-none sticky bottom-0 z-1 -mx-gutter mt-auto flex flex-col gap-2.5 bg-linear-[transparent,var(--background)_30px] px-gutter pt-9 pb-[calc(16px+env(safe-area-inset-bottom))] *:pointer-events-auto',
      className,
    )}
    {...props}
  />
);
