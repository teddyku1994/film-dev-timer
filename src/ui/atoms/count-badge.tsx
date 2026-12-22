import { cn } from '@/lib/utils';
import { Icon } from '@/ui/atoms/icon';

/** A plus until something is added, then a tick, then how many. */
export const CountBadge = ({ count }: { count: number }) => (
  <span
    className={cn(
      'grid size-8 place-items-center rounded-full',
      count > 0 && 'bg-foreground font-heading text-background',
    )}
  >
    {count > 1 ? count : <Icon name={count === 1 ? 'check' : 'plus'} className="w-5" />}
  </span>
);
