import type { CSSProperties } from 'react';

import { formatTime } from '@/domain/profile';

/** Widths in Sofia Sans Extra Condensed at weight 800, less the blank edge of the outer digits. */
const DIGIT_EM = 0.46;
const COLON_AND_EDGES_EM = 0.145;

/** Fills the width of the phone, whatever the number of digits. */
export function BigTime({ seconds }: { seconds: number }) {
  const time = formatTime(seconds);
  return (
    <p
      className="time"
      role="timer"
      style={{ '--time-em': (time.length - 1) * DIGIT_EM + COLON_AND_EDGES_EM } as CSSProperties}
    >
      <span>{time}</span>
    </p>
  );
}
