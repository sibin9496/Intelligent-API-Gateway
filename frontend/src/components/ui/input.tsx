import * as React from 'react';
import { cn } from '../../lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          'w-full rounded-xl border border-[color:var(--premium-border)] bg-[color:var(--premium-surface)] px-4 py-3 text-sm text-[color:var(--premium-text-primary)] placeholder:text-[color:var(--premium-text-secondary)] outline-none transition',
          'focus:ring-2 focus:ring-[color:var(--premium-primary)]/20 focus:border-[color:var(--premium-primary)]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

