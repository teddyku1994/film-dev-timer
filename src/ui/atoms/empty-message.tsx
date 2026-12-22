import type { ReactNode } from 'react';

/** What to do first, where a list has nothing in it yet. */
export const EmptyMessage = ({ children }: { children: ReactNode }) => (
  <p className="max-w-[32ch] px-1 pt-4 pb-6 text-heading text-muted-foreground">{children}</p>
);
