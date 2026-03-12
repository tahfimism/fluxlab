import * as React from 'react';
import { AppCard, AppCardContent } from './AppCard';
import { cn } from '@/lib/utils';

export interface MetricCardProps {
  label: string;
  value: string | number;
  unit: string;
  description?: string;
  className?: string;
  highlight?: boolean;
}

export function MetricCard({ label, value, unit, description, className, highlight }: MetricCardProps) {
  return (
    <AppCard
      className={cn(
        'transition-colors duration-200 bg-card/50 hover:bg-card border-border/40 overflow-hidden relative group',
        highlight && 'border-primary/40 shadow-[0_0_15px_-3px_rgba(255,255,255,0.05)] bg-primary/5',
        className
      )}
    >
      {highlight && (
        <div className="absolute top-0 left-0 w-1 h-full bg-primary/80" />
      )}
      <AppCardContent className="p-4 flex flex-col justify-center h-full gap-1">
        <p className="text-xs font-medium text-muted-foreground font-sans uppercase tracking-wider mb-1">
          {label}
        </p>
        <div className="flex items-baseline gap-1.5 font-mono">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            {value}
          </span>
          <span className="text-sm font-semibold text-muted-foreground/80">
            {unit}
          </span>
        </div>
        {description && (
          <p className="text-[11px] text-muted-foreground/60 leading-tight mt-1 font-sans">
            {description}
          </p>
        )}
      </AppCardContent>
    </AppCard>
  );
}
