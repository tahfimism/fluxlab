import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity } from 'lucide-react';
import { CircuitTemplate, SweepResult } from '@/types/circuit';
import { lazy, Suspense } from 'react';

const Plot = lazy(() => import('react-plotly.js'));

interface SweepAnalysisModalProps {
  template: CircuitTemplate;
  runSweep: (sweepParam: string, min: number, max: number, steps: number, metricPath: string) => SweepResult;
}

const AVAILABLE_METRICS = [
  { label: 'Gain (Midband)', value: 'small_signal.Av_midband' },
  { label: 'Input Impedance (Zin)', value: 'small_signal.Zin' },
  { label: 'Output Impedance (Zout)', value: 'small_signal.Zout' },
  { label: 'Transconductance (gm)', value: 'small_signal.gm' },
  { label: 'Base Resistance (r_pi)', value: 'small_signal.r_pi' },
  { label: 'Collector Current (Ic)', value: 'dc_bias.Ic' },
  { label: 'Base Current (Ib)', value: 'dc_bias.Ib' },
  { label: 'Vce', value: 'dc_bias.Vce' },
  { label: 'Vc', value: 'dc_bias.Vc' },
  { label: 'Ve', value: 'dc_bias.Ve' },
];

export function SweepAnalysisModal({ template, runSweep }: SweepAnalysisModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [param, setParam] = useState(template.components[0]?.id || '');
  const [metric, setMetric] = useState(AVAILABLE_METRICS[0].value);
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [steps, setSteps] = useState(20);
  const [result, setResult] = useState<SweepResult | null>(null);

  const handleSweep = () => {
    if (!param) return;
    const res = runSweep(param, Number(min), Number(max), Number(steps), metric);
    setResult(res);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sweep</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-[#0A0A0B] border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="text-sm font-mono tracking-widest uppercase text-primary">Sweep Analysis</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-5 gap-4 mt-4 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Metric</label>
            <Select value={metric} onValueChange={setMetric}>
              <SelectTrigger className="h-8 text-xs font-mono">
                <SelectValue placeholder="Select metric" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_METRICS.map(m => (
                  <SelectItem key={m.value} value={m.value} className="text-xs font-mono">{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Parameter</label>
            <Select value={param} onValueChange={setParam}>
              <SelectTrigger className="h-8 text-xs font-mono">
                <SelectValue placeholder="Select param" />
              </SelectTrigger>
              <SelectContent>
                {template.components.filter(c => c.type !== 'parameter').map(c => (
                  <SelectItem key={c.id} value={c.id} className="text-xs font-mono">{c.label} ({c.id})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Min Value</label>
            <Input type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} className="h-8 text-xs font-mono" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Max Value</label>
            <Input type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} className="h-8 text-xs font-mono" />
          </div>
          <Button onClick={handleSweep} className="h-8 text-xs font-mono">Run Sweep</Button>
        </div>

        {result && result.results.length > 0 && result.results[0].metric_value !== undefined && (
          <div className="mt-6 border border-border rounded-sm overflow-hidden h-[300px]">
            <Suspense fallback={<div className="h-full flex items-center justify-center text-xs font-mono text-muted-foreground">Loading plot...</div>}>
              <Plot
                data={[{
                x: result.values,
                y: result.results.map(r => {
                  if (result.metric.includes('Av_midband') && r.metric_value) {
                    return 20 * Math.log10(Math.abs(r.metric_value));
                  }
                  return r.metric_value;
                }),
                type: 'scatter',
                mode: 'lines+markers',
                line: { color: '#FF3300', width: 2 },
                marker: { size: 6, color: '#FFD700' },
                name: AVAILABLE_METRICS.find(m => m.value === result.metric)?.label || result.metric,
              }]}
              layout={{
                paper_bgcolor: '#0A0A0B',
                plot_bgcolor: '#0A0A0B',
                font: { family: 'JetBrains Mono', color: '#E0E0E0', size: 10 },
                margin: { l: 50, r: 20, t: 30, b: 40 },
                xaxis: { title: { text: `Parameter Value (${result.parameter})` }, gridcolor: '#2A2A2D' },
                yaxis: { title: { text: result.metric.includes('Av_midband') ? 'Gain (dB)' : AVAILABLE_METRICS.find(m => m.value === result.metric)?.label || result.metric }, gridcolor: '#2A2A2D' },
                height: 300,
              }}
                config={{ displayModeBar: false, responsive: true }}
                style={{ width: '100%', height: '100%' }}
              />
            </Suspense>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}