import type { Interval } from '@/domain/agitation';
import { formatTime } from '@/domain/profile';
import { cn } from '@/lib/utils';

interface Props {
  kind: Interval['kind'];
  seconds: number;
}

/** What to do now, readable from two metres. A filled block means move. Plain text means leave it. */
export const Instruction = ({ kind, seconds }: Props) => (
  <p
    className={cn(
      'mb-3.5 flex items-center justify-between gap-3 rounded-panel py-3 text-[clamp(34px,calc(var(--width)*0.115),56px)] leading-[1.05] font-title tracking-[-0.02em] transition-[padding] duration-250 ease-slide',
      kind === 'agitate' && 'bg-foreground px-5 text-background',
    )}
  >
    <span role="status">{kind === 'agitate' ? 'Agitate' : 'Rest'}</span>
    <span className="font-numerals text-[1.3em] leading-[0.8] tracking-normal">{formatTime(seconds)}</span>
  </p>
);
