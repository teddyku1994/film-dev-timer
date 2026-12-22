import { useRef, type ReactNode } from 'react';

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

/** Slides up from the bottom. Only its head can be pulled down, as its content scrolls. */
export function Sheet({ title, onClose, isQuestion = false, startTyping = false, children }: Props) {
  const content = useRef<HTMLDivElement>(null);

  return (
    <Drawer defaultOpen driver="pointer" onOpenChangeComplete={(isOpen) => !isOpen && onClose()}>
      <DrawerContent initialFocus={startTyping ? () => content.current?.querySelector('input') ?? null : 'auto'}>
        <header className="relative flex min-h-19 flex-none cursor-grab touch-none items-center justify-between gap-3 pt-5 pr-2 pb-2 pl-5 before:absolute before:top-2 before:left-[calc(50%-20px)] before:h-1.25 before:w-10 before:rounded-full before:bg-control-border">
          <DrawerTitle>{title}</DrawerTitle>
          {!isQuestion && <DrawerClose render={<Button variant="ghost" size="compact" />}>Done</DrawerClose>}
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
