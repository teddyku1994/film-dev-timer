import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { Button } from '@/ui/atoms/button';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/ui/atoms/drawer';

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

/** Slides up from the bottom. Only its head can be pulled down, as its content scrolls. */
export function Sheet({ title, onClose, isQuestion = false, startTyping = false, children }: Props) {
  const [isOpen, setIsOpen] = useState(true);
  const content = useRef<HTMLDivElement>(null);
  const pullFrom = useRef<number | null>(null);

  /** The drawer itself closes on a flick, or on a slow pull past its middle, which is far on a tall sheet. */
  function release(event: PointerEvent) {
    const isPull = event.type === 'pointerup' && pullFrom.current !== null;
    if (isPull && event.clientY - pullFrom.current! > DISMISS_PX) setIsOpen(false);
    pullFrom.current = null;
  }

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(next) => setIsOpen(next)}
      driver="pointer"
      onOpenChangeComplete={(isShown) => !isShown && onClose()}
    >
      <DrawerContent
        onPointerUp={release}
        onPointerCancel={release}
        initialFocus={startTyping ? () => content.current?.querySelector('input') ?? null : 'auto'}
      >
        <header
          onPointerDown={(event) => {
            pullFrom.current = event.clientY;
          }}
          className="relative flex min-h-19 flex-none cursor-grab touch-none items-center justify-between gap-3 pt-5 pr-2 pb-2 pl-5 before:absolute before:top-2 before:left-[calc(50%-20px)] before:h-1.25 before:w-10 before:rounded-full before:bg-control-border"
        >
          <DrawerTitle>{title}</DrawerTitle>
          {!isQuestion && (
            <DrawerClose render={<Button variant="ghost" size="compact" className="flex-none" />}>Done</DrawerClose>
          )}
        </header>
        <div
          ref={content}
          data-drawer-no-drag
          className="grid scrollbar-none auto-rows-max grid-cols-[minmax(0,1fr)] overflow-y-auto overscroll-contain px-5 pb-[calc(20px+env(safe-area-inset-bottom))]"
        >
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
