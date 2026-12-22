import { Textarea as TextareaPrimitive } from '@ui-sdk/react/textarea';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import { inputVariants } from '@/ui/atoms/input';

export const Textarea = ({ className, ...props }: ComponentProps<typeof TextareaPrimitive>) => (
  <TextareaPrimitive
    className={cn(inputVariants(), 'h-auto resize-none pt-2 pb-3.5 leading-[1.4]', className)}
    {...props}
  />
);
