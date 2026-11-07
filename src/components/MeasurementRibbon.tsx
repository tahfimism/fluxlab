import * as React from 'react';
import { DCBiasResult, SmallSignalResult } from '@/types/circuit';
import { Activity, ChevronDown, ChevronUp, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MeasurementRibbonProps {
  dcBias: DCBiasResult;
  smallSignal: SmallSignalResult;
  circuitName: string;
  className?: string;
}

export function MeasurementRibbon({
  dcBias,
  smallSignal,
  circuitName,
  className,
}: MeasurementRibbonProps) {
  const [isExpanded, setIsExpanded] = React.useState(true);

  const Vce = dcBias?.Vce;
  const Ic = dcBias?.Ic;
  const Av = smallSignal?.Av_midband;
  const Zin = smallSignal?.Zin;
  const gm = smallSignal?.gm;

  // Operating region logic for BJTs
  let regionStatus = 'Active linear';
  let statusColor = 'text-primary';
  let StatusIcon = CheckCircle;

  if (Vce !== undefined && Vce < 0.35) {
    regionStatus = 'Saturation region (V_CE < 0.35V)';
    statusColor = 'text-accent';
    StatusIcon = AlertCircle;
  } else if (Ic !== undefined && Ic <= 0.01) {
    regionStatus = 'Cutoff region (I_C ≈ 0)';
    statusColor = 'text-accent';
    StatusIcon = AlertCircle;
  }

  // Format impedances
  const formatZ = (val: number | undefined) => {
    if (val === undefined || isNaN(val)) return '—';
    if (val >= 1e6) return `${(val / 1e6).toFixed(2)} MΩ`;
    if (val >= 1000) return `${(val / 1000).toFixed(2)} kΩ`;
    return `${val.toFixed(1)} Ω`;
  };

  return (
    <div
      className={cn(
        'border-b border-border/60 bg-secondary/30 text-foreground transition-all duration-200 select-none shrink-0',
        className
      )}
    >
      <div className="h-8 px-3 flex items-center justify-between gap-3 text-xs">
        {/* Left: Circuit identifier and status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-medium text-foreground text-xs truncate max-w-[140px] sm:max-w-[200px]">
              {circuitName}
            </span>
          </div>

          <div className="h-3.5 w-px bg-border/60 hidden sm:block" />

          {/* Region status */}
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <StatusIcon className={cn('w-3 h-3', statusColor)} />
            <span className={cn('text-[11px] font-mono', statusColor)}>
              {regionStatus}
            </span>
          </div>
        </div>

        {/* Center/Right: Live Metric Pills */}
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto hide-scrollbar font-mono text-xs">
          {Vce !== undefined && (
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] text-muted-foreground">V_CE</span>
              <span className="font-medium text-foreground tabular-nums">
                {Vce.toFixed(2)}
                <span className="text-[10px] text-muted-foreground ml-0.5">V</span>
              </span>
            </div>
          )}

          {Ic !== undefined && (
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] text-muted-foreground">I_C</span>
              <span className="font-medium text-foreground tabular-nums">
                {Ic.toFixed(3)}
                <span className="text-[10px] text-muted-foreground ml-0.5">mA</span>
              </span>
            </div>
          )}

          {Av !== undefined && (
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] text-muted-foreground">A_v</span>
              <span className="font-medium text-primary tabular-nums">
                {Av.toFixed(1)}
                <span className="text-[10px] text-muted-foreground ml-0.5">V/V</span>
              </span>
            </div>
          )}

          {Zin !== undefined && (
            <div className="hidden md:flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] text-muted-foreground">Z_in</span>
              <span className="font-medium text-foreground tabular-nums">
                {formatZ(Zin)}
              </span>
            </div>
          )}

          {gm !== undefined && (
            <div className="hidden lg:flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] text-muted-foreground">g_m</span>
              <span className="font-medium text-foreground tabular-nums">
                {gm.toFixed(1)}
                <span className="text-[10px] text-muted-foreground ml-0.5">mS</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
