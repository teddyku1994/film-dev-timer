import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** What an invalid field accepts. It gets a full row of the grid its field is in. */
export const FieldHint = ({ className, ...props }: ComponentProps<'span'>) => (
  <span className={cn('col-span-full block text-center text-note leading-[1.2]', className)} {...props} />
);
