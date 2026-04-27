import * as React from 'react';
import { cn } from '../../lib/utils';

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  disabled,
  className,
}: SelectProps) {
  return (
    <select
      className={cn(
        'w-full rounded-xl border border-[color:var(--premium-border)] bg-[color:var(--premium-surface)] px-4 py-3 text-sm text-[color:var(--premium-text-primary)] outline-none transition',
        'focus:ring-2 focus:ring-[color:var(--premium-primary)]/20 focus:border-[color:var(--premium-primary)]',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      )}
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => onValueChange?.(e.target.value)}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

