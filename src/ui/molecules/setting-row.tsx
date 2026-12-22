import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** A name on the left and its control on the right. A hint inside the control gets the full width below. */
export const SettingRow = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'grid min-h-15 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 leading-[1.2] font-semibold',
      className,
    )}
    {...props}
  />
);
