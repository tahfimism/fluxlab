/**
 * ResultsSummary — compact numeric output for DC bias and small-signal results.
 */
import { DCBiasResult, SmallSignalResult } from '@/types/circuit';

interface ResultsSummaryProps {
  dcBias: DCBiasResult;
  smallSignal: SmallSignalResult;
  showDC: boolean;
  showAC: boolean;
}

const units: Record<string, string> = {
  Vth: 'V', Rth: 'Ω', Ib: 'µA', Ic: 'mA', Ie: 'mA', Vce: 'V', Vc: 'V', Ve: 'V',
  gm: 'mS', r_pi: 'Ω', Av_midband: '', Zin: 'Ω', Zout: 'Ω',
  fc: 'Hz', tau: 'µs',
};

function ResultBlock({ title, data }: { title: string; data: Record<string, number | undefined> }) {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return null;

  return (
    <div className="mb-3">
      <div className="text-[10px] font-mono text-primary uppercase tracking-widest mb-1">{title}</div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
        {entries.map(([key, val]) => (
          <div key={key} className="flex justify-between text-xs font-mono">
            <span className="text-muted-foreground">{key}</span>
            <span className="text-foreground">
              {typeof val === 'number' ? val.toPrecision(4) : val}
              <span className="text-muted-foreground ml-0.5 text-[10px]">{units[key] || ''}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultsSummary({ dcBias, smallSignal, showDC, showAC }: ResultsSummaryProps) {
  // Always show Results Block if data exists, even if flags are false (e.g. for RC low pass filters)
  const hasDC = Object.keys(dcBias || {}).length > 0;
  const hasAC = Object.keys(smallSignal || {}).length > 0;

  return (
    <div className="border border-border rounded-sm p-2 bg-card">
      {(showDC || hasDC) && <ResultBlock title="Operating Point / DC Bias" data={dcBias} />}
      {(showAC || hasAC) && <ResultBlock title="Small Signal / AC" data={smallSignal} />}
    </div>
  );
}
