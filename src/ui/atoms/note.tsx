import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Small soft text that explains what is above it. */
export const Note = ({ className, ...props }: ComponentProps<'p'>) => (
  <p className={cn('px-1 text-note text-pretty text-muted-foreground', className)} {...props} />
);
