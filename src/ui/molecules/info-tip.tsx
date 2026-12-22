import type { ComponentProps } from 'react';

import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/atoms/tooltip';

interface Props extends Pick<ComponentProps<typeof TooltipContent>, 'anchor' | 'children'> {
  label: string;
}

/**
 * A short explanation that shows while a mouse is over the button, or after a tap until the next one.
 * It is as wide as its anchor and covers the anchor's lower edge.
 */
export const InfoTip = ({ label, anchor, children }: Props) => (
  <Tooltip toggleable delay={0}>
    <TooltipTrigger aria-label={label} render={<Button variant="subtle" size="icon" className="-ml-2" />}>
      <Icon name="info" className="w-5" />
    </TooltipTrigger>
    <TooltipContent className="w-(--anchor-width)" anchor={anchor} side="bottom" align="start" sideOffset={-5}>
      {children}
    </TooltipContent>
  </Tooltip>
);
