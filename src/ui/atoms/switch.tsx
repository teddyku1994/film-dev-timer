import { Switch as SwitchPrimitive, SwitchThumb } from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export const Switch = ({ className, ...props }: ComponentProps<typeof SwitchPrimitive>) => (
  <SwitchPrimitive
    className={cn(
      'relative block h-8.5 w-14 flex-none rounded-full border-2 border-control-border bg-background transition-[background-color] duration-180 data-checked:border-primary data-checked:bg-primary',
      className,
    )}
    {...props}
  >
    {/* Dark on white looks smaller than light on black, so the knob grows a little to look the same size. */}
    <SwitchThumb className="absolute top-1 left-1 block size-5.5 rounded-full bg-foreground transition-transform duration-180 ease-slide data-checked:translate-x-5.5 data-checked:scale-110 data-checked:bg-primary-foreground" />
  </SwitchPrimitive>
);
