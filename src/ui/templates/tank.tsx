import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** The whole screen is the tank, with the liquid behind everything else. */
export const Tank = ({ className, ...props }: ComponentProps<'main'>) => (
  <main
    className={cn(
      'relative isolate flex min-h-dvh w-full flex-col gap-3 overflow-hidden pt-[calc(4px+env(safe-area-inset-top))] pr-[max(calc(var(--spacing-gutter)+env(safe-area-inset-right)),calc((100vw-var(--container-page))/2))] pb-[calc(20px+env(safe-area-inset-bottom))] pl-[max(calc(var(--spacing-gutter)+env(safe-area-inset-left)),calc((100vw-var(--container-page))/2))] select-none [--width:min(100vw,var(--container-page))] [@media(max-height:640px)]:gap-1.5',
      className,
    )}
    {...props}
  />
);

export const TankBody = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('flex flex-1 flex-col justify-center', className)} {...props} />
);

export const TankTitle = ({ className, children, ...props }: ComponentProps<'h1'>) => (
  <h1
    className={cn(
      'line-clamp-2 text-[clamp(34px,calc(var(--width)*0.115),54px)] leading-[1.1] font-title tracking-[-0.02em] text-balance wrap-anywhere',
      className,
    )}
    {...props}
  >
    {children}
  </h1>
);

/** A title with each of its parts on a line of its own. `label` is how it is read out. */
export const TankTitleLines = ({ lines, label }: { lines: string[]; label: string }) => (
  <h1
    className="grid overflow-hidden text-[clamp(25px,calc(var(--width)*0.084),42px)] leading-[1.1] font-title tracking-[-0.02em] text-balance wrap-anywhere"
    aria-label={label}
  >
    {lines.map((line) => (
      <span key={line} className="truncate">
        {line}
      </span>
    ))}
  </h1>
);

export const TankLine = ({ className, ...props }: ComponentProps<'p'>) => (
  <p className={cn('text-status/tight font-semibold wrap-anywhere', className)} {...props} />
);
