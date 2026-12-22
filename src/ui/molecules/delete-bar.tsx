import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';

type Props = Omit<ComponentProps<typeof Button>, 'variant' | 'size'>;

/**
 * Ends a sheet with a bar that deletes what the sheet is about. The negative margins undo the padding of the
 * sheet's content, so the red runs to its edges, and the bar's own padding clears the phone's home indicator.
 */
export const DeleteBar = ({ className, ...props }: Props) => (
  <Button
    variant="destructive"
    className={cn(
      '-mx-5 mt-4 -mb-[calc(20px+env(safe-area-inset-bottom))] min-h-[calc(60px+env(safe-area-inset-bottom))] w-auto rounded-none pb-[calc(8px+env(safe-area-inset-bottom))] focus-visible:-outline-offset-3 active:scale-none',
      className,
    )}
    {...props}
  />
);
