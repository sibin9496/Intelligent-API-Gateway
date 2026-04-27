import * as React from 'react';
import { cn } from '../../lib/utils';

export function PremiumBentoLayout({
  title,
  subtitle,
  actions,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'premium-light min-h-screen',
        'bg-[color:var(--premium-background)] text-[color:var(--premium-text-primary)]',
        className,
      )}
    >
      <div className="mx-auto max-w-7xl p-6">
        <div className="grid grid-cols-12 gap-6">
          <header className="col-span-12 flex flex-col gap-1 md:gap-2">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="text-sm md:text-base text-[color:var(--premium-text-secondary)]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
              {actions ? <div className="md:pb-1">{actions}</div> : null}
            </div>
          </header>

          <section className="col-span-12">{children}</section>
        </div>
      </div>
    </div>
  );
}

