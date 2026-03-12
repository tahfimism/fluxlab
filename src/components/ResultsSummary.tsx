import { DCBiasResult, SmallSignalResult } from '@/types/circuit';
import { MetricCard } from './MetricCard';

interface ResultsSummaryProps {
  dcBias: DCBiasResult;
  smallSignal: SmallSignalResult;
  showDC: boolean;
  showAC: boolean;
}

const units: Record<string, string> = {
  Vth: 'V', Rth: 'Ω', Ib: 'µA', Ic: 'mA', Ie: 'mA', Vce: 'V', Vc: 'V', Ve: 'V',
  gm: 'mS', r_pi: 'Ω', Av_midband: 'V/V', Zin: 'Ω', Zout: 'Ω',
  fc: 'Hz', tau: 'µs', Vout: 'V', Iout: 'mA'
};

const labels: Record<string, string> = {
  Vth: 'Thevenin Voltage', Rth: 'Thevenin Resistance', Ib: 'Base Current',
  Ic: 'Collector Current', Ie: 'Emitter Current', Vce: 'Vce',
  Vc: 'Collector Voltage', Ve: 'Emitter Voltage', gm: 'Transconductance',
  r_pi: 'Base Resistance (r_pi)', Av_midband: 'Voltage Gain',
  Zin: 'Input Impedance', Zout: 'Output Impedance', fc: 'Cutoff Frequency',
  tau: 'Time Constant', Vout: 'Output Voltage', Iout: 'Output Current'
};

function formatValue(key: string, val: number | undefined) {
  if (val === undefined || val === null || isNaN(val)) return 'N/A';
  if (val === 0) return '0';

  if (key === 'Ib') return (val * 1e6).toPrecision(4);
  if (key === 'Ic' || key === 'Ie' || key === 'Iout') return (val * 1e3).toPrecision(4);
  if (key === 'gm') return (val * 1e3).toPrecision(4);
  if (key === 'tau') return (val * 1e6).toPrecision(4);

  if (Math.abs(val) >= 1000) return (val / 1000).toPrecision(4) + 'k';

  return val.toPrecision(4);
}

function ResultBlock({ title, data }: { title: string; data: Record<string, number | undefined> }) {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined && !isNaN(v as number));
  if (entries.length === 0) return null;

  return (
    <div className="mb-4">
      <h3 className="text-[11px] font-semibold text-primary/80 font-mono tracking-widest mb-2 uppercase">
        {title}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-2">
        {entries.map(([key, val]) => (
          <MetricCard
            key={key}
            label={key}
            value={formatValue(key, val)}
            unit={units[key] || ''}
            description={labels[key]}
            highlight={key === 'Av_midband' || key === 'fc' || key === 'Vce' || key === 'Ic'}
          />
        ))}
      </div>
    </div>
  );
}

export function ResultsSummary({ dcBias, smallSignal, showDC, showAC }: ResultsSummaryProps) {
  const hasDC = Object.keys(dcBias || {}).length > 0;
  const hasAC = Object.keys(smallSignal || {}).length > 0;

  return (
    <div className="space-y-4 px-2 py-1">
      {(showDC || hasDC) && <ResultBlock title="Operating Point" data={dcBias} />}
      {(showAC || hasAC) && <ResultBlock title="Analysis & Gain" data={smallSignal} />}
      {!hasDC && !hasAC && (
        <div className="flex items-center justify-center h-[100px] text-xs text-muted-foreground font-sans">
          No results available for this configuration.
        </div>
      )}
    </div>
  );
}
