import type { CSSProperties } from 'react';

/** Widths in Sofia Sans Extra Condensed at weight 800, less the blank edge of the outer digits. */
const DIGIT_EM = 0.46;
const COLON_AND_EDGES_EM = 0.145;

/**
 * Fills the width of the phone, whatever the number of digits in a time such as "7:30". The box is as
 * tall as four figures, the largest size, so losing a digit moves nothing else.
 */
export const BigTime = ({ time }: { time: string }) => (
  <p
    className="my-[clamp(14px,3dvh,28px)] flex h-[min(calc(var(--fit)/1.525*0.7),32dvh)] items-center [--fit:calc(var(--width)-2*var(--spacing-gutter))] [@media(max-height:640px)]:my-3 [@media(max-height:640px)]:h-[min(calc(var(--fit)/1.525*0.7),26dvh)]"
    role="timer"
    style={{ '--time-em': (time.length - 1) * DIGIT_EM + COLON_AND_EDGES_EM } as CSSProperties}
  >
    <span className="ml-[-0.035em] font-numerals text-[min(calc(var(--fit)/var(--time-em)),46dvh)] leading-[0.7] font-title whitespace-nowrap [@media(max-height:640px)]:text-[min(calc(var(--fit)/var(--time-em)),37dvh)]">
      {time}
    </span>
  </p>
);
