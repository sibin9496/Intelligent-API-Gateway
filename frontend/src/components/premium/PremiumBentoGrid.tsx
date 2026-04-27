import * as React from 'react';
import { cn } from '../../lib/utils';

export function PremiumBentoGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('grid grid-cols-12 gap-6', className)}>
      {children}
    </div>
  );
}

