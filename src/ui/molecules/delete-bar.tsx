import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';

type Props = Omit<ComponentProps<typeof Button>, 'variant' | 'size'>;

/** Ends a sheet with a square bar, as wide as the lines above it, that deletes what the sheet is about. */
export const DeleteBar = ({ className, ...props }: Props) => (
  <Button variant="destructive" className={cn('rounded-none active:scale-none', className)} {...props} />
);
