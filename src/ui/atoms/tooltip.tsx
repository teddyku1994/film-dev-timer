import { TooltipContent as TooltipContentPrimitive } from '@ui-sdk/react/tooltip';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export { Tooltip, TooltipTrigger } from '@ui-sdk/react/tooltip';

export const TooltipContent = ({ className, ...props }: ComponentProps<typeof TooltipContentPrimitive>) => (
  <TooltipContentPrimitive
    className={cn('rounded-field bg-popover px-3.5 py-3 text-note text-popover-foreground', className)}
    {...props}
  />
);
