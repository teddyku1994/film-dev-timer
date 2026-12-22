import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { Icon } from '@/ui/atoms/icon';

interface Props {
  label: string;
  children: ReactNode;
}

/** A short explanation that shows while a mouse is over the button, or after a tap until the next one. */
export function InfoTip({ label, children }: Props) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  const isOpen = isHovered || isPinned;

  useEffect(() => {
    if (!isPinned) return;
    const putAway = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setIsPinned(false);
    };
    document.addEventListener('pointerdown', putAway);
    return () => document.removeEventListener('pointerdown', putAway);
  }, [isPinned]);

  return (
    <span
      ref={root}
      // A tap also reports entering, which would open the tip just before the click closes it.
      onPointerEnter={({ pointerType }) => setIsHovered(pointerType === 'mouse')}
      onPointerLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        className="round-button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-describedby={isOpen ? tipId : undefined}
        onClick={() => setIsPinned(!isPinned)}
        onBlur={() => setIsPinned(false)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !isOpen) return;
          // Otherwise Escape closes the whole sheet.
          event.preventDefault();
          setIsPinned(false);
          setIsHovered(false);
        }}
      >
        <Icon name="info" />
      </button>
      {isOpen && (
        <span className="tip" role="tooltip" id={tipId}>
          {children}
        </span>
      )}
    </span>
  );
}
