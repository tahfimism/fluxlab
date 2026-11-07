import { DCBiasResult, SmallSignalResult } from '@/types/circuit';
import { MetricCard } from './MetricCard';

interface ResultsSummaryProps {
  dcBias: DCBiasResult;
  smallSignal: SmallSignalResult;
  showDC: boolean;
  showAC: boolean;
}

interface MetricMeta {
  symbol: string;
  name: string;
  unit: string;
}

const METRIC_DEFS: Record<string, MetricMeta> = {
  Vth: { symbol: 'V_th', name: 'Thévenin voltage', unit: 'V' },
  Rth: { symbol: 'R_th', name: 'Thévenin resistance', unit: 'Ω' },
  Ib: { symbol: 'I_B', name: 'Base current', unit: 'µA' },
  Ic: { symbol: 'I_C', name: 'Collector current', unit: 'mA' },
  Ie: { symbol: 'I_E', name: 'Emitter current', unit: 'mA' },
  Vce: { symbol: 'V_CE', name: 'Collector-emitter voltage', unit: 'V' },
  Vc: { symbol: 'V_C', name: 'Collector voltage', unit: 'V' },
  Ve: { symbol: 'V_E', name: 'Emitter voltage', unit: 'V' },
  gm: { symbol: 'g_m', name: 'Transconductance', unit: 'mS' },
  r_pi: { symbol: 'r_π', name: 'Input dynamic resistance', unit: 'Ω' },
  Av_midband: { symbol: 'A_v', name: 'Voltage gain (midband)', unit: 'V/V' },
  Zin: { symbol: 'Z_in', name: 'Input impedance', unit: 'Ω' },
  Zout: { symbol: 'Z_out', name: 'Output impedance', unit: 'Ω' },
  fc: { symbol: 'f_c', name: 'Cutoff frequency', unit: 'Hz' },
  tau: { symbol: 'τ', name: 'Time constant', unit: 'µs' },
  Vout: { symbol: 'V_out', name: 'Output voltage', unit: 'V' },
  Iout: { symbol: 'I_out', name: 'Output current', unit: 'mA' },
};

function formatDisplayValue(key: string, val: number | undefined): { value: string; unit: string } {
  const defaultUnit = METRIC_DEFS[key]?.unit || '';
  if (val === undefined || val === null || isNaN(val)) {
    return { value: '—', unit: defaultUnit };
  }
  if (val === 0) {
    return { value: '0', unit: defaultUnit };
  }

  // Handle impedance scaling (Ω to kΩ / MΩ)
  if (key === 'Rth' || key === 'Zin' || key === 'Zout' || key === 'r_pi') {
    const absVal = Math.abs(val);
    if (absVal >= 1e6) {
      return { value: (val / 1e6).toPrecision(4), unit: 'MΩ' };
    }
    if (absVal >= 1000) {
      return { value: (val / 1000).toPrecision(4), unit: 'kΩ' };
    }
    return { value: val.toPrecision(4), unit: 'Ω' };
  }

  // Handle frequency scaling (Hz to kHz / MHz)
  if (key === 'fc') {
    const absVal = Math.abs(val);
    if (absVal >= 1e6) {
      return { value: (val / 1e6).toPrecision(4), unit: 'MHz' };
    }
    if (absVal >= 1000) {
      return { value: (val / 1000).toPrecision(4), unit: 'kHz' };
    }
    return { value: val.toPrecision(4), unit: 'Hz' };
  }

  // Standard engineering numbers
  const absVal = Math.abs(val);
  if (absVal >= 10000 || (absVal < 0.001 && absVal > 0)) {
    return { value: val.toExponential(3), unit: defaultUnit };
  }

  return { value: val.toPrecision(4), unit: defaultUnit };
}

function ResultBlock({
  title,
  data,
}: {
  title: string;
  data: Record<string, number | undefined>;
}) {
  const entries = Object.entries(data).filter(
    ([, v]) => v !== undefined && !isNaN(v as number)
  );
  if (entries.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium text-foreground tracking-tight">
        {title}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5">
        {entries.map(([key, rawVal]) => {
          const meta = METRIC_DEFS[key] || { symbol: key, name: key, unit: '' };
          const { value, unit } = formatDisplayValue(key, rawVal);
          const isHighlight =
            key === 'Av_midband' || key === 'Vce' || key === 'Ic' || key === 'fc';

          return (
            <MetricCard
              key={key}
              label={meta.symbol}
              value={value}
              unit={unit}
              description={meta.name}
              highlight={isHighlight}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ResultsSummary({ dcBias, smallSignal, showDC, showAC }: ResultsSummaryProps) {
  const hasDC = Object.keys(dcBias || {}).length > 0;
  const hasAC = Object.keys(smallSignal || {}).length > 0;

  return (
    <div className="space-y-6">
      {(showDC || hasDC) && <ResultBlock title="Operating point (DC bias)" data={dcBias} />}
      {(showAC || hasAC) && <ResultBlock title="Small signal & frequency analysis" data={smallSignal} />}
      {!hasDC && !hasAC && (
        <div className="flex items-center justify-center h-28 text-xs text-muted-foreground border border-dashed border-border/60 rounded-lg">
          No operating metrics computed for this configuration.
        </div>
      )}
    </div>
  );
}
