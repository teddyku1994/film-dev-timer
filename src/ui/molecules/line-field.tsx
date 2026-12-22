import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const ROW =
  'relative grid min-h-15 grid-cols-[116px_minmax(0,1fr)] items-center border-b text-muted-foreground focus-within:border-primary';

interface Props extends ComponentProps<'label'> {
  /** Puts the field below its name, for longer text. */
  isStacked?: boolean;
}

/** A name on the left and its field on the right, on a line that lights up while the field is in use. */
export const LineField = ({ isStacked = false, className, children, ...props }: Props) => (
  <label className={cn(ROW, isStacked && 'grid-cols-1 pt-4', className)} {...props}>
    {children}
  </label>
);

/** The same row for a value that takes more than one field. */
export const LineFieldGroup = ({ className, ...props }: ComponentProps<'div'>) => (
  <div role="group" className={cn(ROW, className)} {...props} />
);
