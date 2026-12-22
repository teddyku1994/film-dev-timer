import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** The buttons at the end of a sheet that asks a question. */
export const Choices = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('mt-6 grid gap-2.5 *:min-h-15', className)} {...props} />
);
