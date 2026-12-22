import type { ReactNode } from 'react';

import { Button } from '@/ui/atoms/button';

interface Props {
  children: ReactNode;
  onDismiss: () => void;
}

export const NoticeBanner = ({ children, onDismiss }: Props) => (
  <div
    className="flex items-center gap-4 bg-secondary px-gutter pt-[calc(12px+env(safe-area-inset-top))] pb-3"
    role="alert"
  >
    <p className="flex-1 text-note">{children}</p>
    <Button variant="inverse" className="w-auto" onClick={onDismiss}>
      OK
    </Button>
  </div>
);
