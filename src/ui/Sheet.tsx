import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from 'react';
import { prefersLessMotion } from './motion';

interface Props {
  title: string;
  /** Called after the sheet has closed, however that happened. */
  onClose: () => void;
  /** A sheet that asks a question has its own buttons instead of Done. */
  isQuestion?: boolean;
  /** Puts the cursor in the first field, for things that need a name first. */
  startTyping?: boolean;
  children: ReactNode;
}

const DISMISS_PX = 90;
/** As long as the closing slide in styles.css. */
const CLOSING_MS = 200;

/**
 * Slides up from the bottom. A native dialog, so the phone's back button and Escape close it. It
 * also closes with Done, with a tap beside it, and by pulling its head down.
 */
export function Sheet({ title, onClose, isQuestion = false, startTyping = false, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pullFrom = useRef<number | null>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current!;
    if (!element.open) element.showModal();
    if (startTyping) element.querySelector('input')?.focus();
    return () => clearTimeout(closing.current);
  }, []);

  const pulled = (event: PointerEvent) =>
    pullFrom.current === null ? 0 : Math.max(0, event.clientY - pullFrom.current);

  function release(event: PointerEvent) {
    const distance = event.type === 'pointerup' ? pulled(event) : 0;
    pullFrom.current = null;
    dialog.current!.style.translate = '';
    if (distance > DISMISS_PX) dialog.current!.close();
  }

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby={titleId}
      onClose={() => {
        closing.current = setTimeout(onClose, prefersLessMotion() ? 0 : CLOSING_MS);
      }}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="sheet-body">
        <header
          className="sheet-head"
          onPointerDown={(event) => {
            if ((event.target as Element).closest('button')) return;
            pullFrom.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (pullFrom.current !== null) dialog.current!.style.translate = `0 ${pulled(event)}px`;
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <h2 id={titleId}>{title}</h2>
          {!isQuestion && (
            <button className="text-button" onClick={() => dialog.current?.close()}>
              Done
            </button>
          )}
        </header>
        <div
          className="sheet-content"
          onKeyDown={(event) => {
            // "Done" on the phone's keyboard puts the keyboard away.
            if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.target.blur();
          }}
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}
