import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';

interface Props extends Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'children'> {
  label: string;
  /** What stands at the end of the row, such as a value or an icon. */
  children: ReactNode;
}

/** A full-width row to tap in a list. */
export const ListRow = ({ label, className, children, ...props }: Props) => (
  <Button
    variant="plain"
    size={null}
    className={cn(
      'flex min-h-14 w-full items-center gap-3.5 text-start text-field font-semibold active:scale-none active:opacity-70',
      className,
    )}
    {...props}
  >
    <span className="flex-1">{label}</span>
    {children}
  </Button>
);
