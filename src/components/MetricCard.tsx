import * as React from 'react';
import { AppCard, AppCardContent } from './AppCard';
import { cn } from '@/lib/utils';
import { RenderLatexText } from './RenderLatexText';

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
        'transition-colors duration-200 bg-card/50 hover:bg-card border-border/40 overflow-hidden relative group rounded-md',
        highlight && 'border-primary/40 shadow-[0_0_10px_-4px_rgba(255,255,255,0.05)] bg-primary/5',
        className
      )}
    >
      {highlight && (
        <div className="absolute top-0 left-0 w-0.5 h-full bg-primary/80" />
      )}
      <AppCardContent className="p-2.5 flex flex-col justify-center h-full gap-0.5">
        <div className="text-[10px] font-semibold text-muted-foreground font-sans uppercase tracking-widest mb-0.5">
          <RenderLatexText text={label} />
        </div>
        <div className="flex items-baseline gap-1 font-mono">
          <span className="text-base font-bold tracking-tight text-foreground">
            {value}
          </span>
          <span className="text-xs font-medium text-muted-foreground/80">
            <RenderLatexText text={unit} />
          </span>
        </div>
        {description && (
          <div className="text-[9px] text-muted-foreground/60 leading-none mt-0.5 font-sans truncate">
            <RenderLatexText text={description} />
          </div>
        )}
      </AppCardContent>
    </AppCard>
  );
}
