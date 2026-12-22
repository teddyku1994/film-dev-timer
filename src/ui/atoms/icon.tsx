import { cn } from '@/lib/utils';

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  down: 'M5 9l7 7 7-7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  info: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M12 11.500v4.500M12 8h.01',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  grip: 'M5 9h14M5 15h14',
  order: 'M8 5v14M8 5L4.500 8.500M8 5l3.500 3.500M16 19V5M16 19l-3.500-3.500M16 19l3.500-3.500',
  sound: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',
  play: 'M8 5.500v13l10.500-6.500z',
  pause: 'M8.500 5.500v13M15.500 5.500v13',
  stop: 'M7 7h10v10H7z',
  restart: 'M5 5v5h5M5.600 10a7.500 7.500 0 1 1-.8 5',
  skip: 'M6 5.500v13l9-6.500zM18.500 5.500v13',
};

type IconName = keyof typeof PATHS;

const SHAPES: Partial<Record<IconName, string>> = {
  more: 'stroke-[3.6]',
  play: 'fill-current',
  skip: 'fill-current',
  stop: 'fill-current',
};

interface Props {
  name: IconName;
  className?: string;
}

export const Icon = ({ name, className }: Props) => (
  <svg
    className={cn(
      'block w-6 flex-none fill-none stroke-current stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]',
      SHAPES[name],
      className,
    )}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d={PATHS[name]} />
  </svg>
);
