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
        'transition-colors bg-card/60 hover:bg-card border-border/60 overflow-hidden relative rounded-lg',
        highlight && 'border-primary/50 bg-secondary/40',
        className
      )}
    >
      {highlight && (
        <div className="absolute top-0 left-0 bottom-0 w-0.5 bg-primary" />
      )}
      <AppCardContent className="p-3 flex flex-col justify-between h-full gap-1">
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-medium text-muted-foreground tracking-tight">
            {label}
          </span>
          {highlight && (
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          )}
        </div>

        <div className="flex items-baseline gap-1 font-mono">
          <span className="text-base font-medium tracking-tight text-foreground tabular-nums">
            {value}
          </span>
          <span className="text-xs font-normal text-muted-foreground">
            {unit}
          </span>
        </div>

        {description && (
          <p className="text-[11px] text-muted-foreground/75 truncate mt-0.5" title={description}>
            {description}
          </p>
        )}
      </AppCardContent>
    </AppCard>
  );
}
