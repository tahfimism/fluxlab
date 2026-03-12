import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity } from 'lucide-react';
import { CircuitTemplate, SweepResult, MonteCarloResult } from '@/types/circuit';
import { lazy, Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Plot = lazy(() => import('react-plotly.js'));

interface SweepAnalysisModalProps {
  template: CircuitTemplate;
  runSweep: (sweepParam: string, min: number, max: number, steps: number, metricPath: string) => SweepResult;
  runMonteCarlo: (tolerance: number, iterations: number, metricPath: string) => MonteCarloResult;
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

export function SweepAnalysisModal({ template, runSweep, runMonteCarlo }: SweepAnalysisModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [param, setParam] = useState(template.components[0]?.id || '');
  const [metric, setMetric] = useState(AVAILABLE_METRICS[0].value);
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [steps, setSteps] = useState(20);
  const [tolerance, setTolerance] = useState(5);
  const [iterations, setIterations] = useState(100);
  const [result, setResult] = useState<SweepResult | null>(null);
  const [mcResult, setMcResult] = useState<MonteCarloResult | null>(null);
  const [mode, setMode] = useState<'sweep' | 'montecarlo'>('sweep');

  const handleSweep = () => {
    if (!param) return;
    const res = runSweep(param, Number(min), Number(max), Number(steps), metric);
    setResult(res);
  };

  const handleMonteCarlo = () => {
    const res = runMonteCarlo(Number(tolerance), Number(iterations), metric);
    setMcResult(res);
  };

  const mcValues = mcResult ? mcResult.results.map(r => r.metric_value).filter(v => v !== undefined) as number[] : [];
  const mcMin = mcValues.length > 0 ? Math.min(...mcValues) : 0;
  const mcMax = mcValues.length > 0 ? Math.max(...mcValues) : 0;
  const hasZeroVariance = mcValues.length > 0 && mcMin === mcMax;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Advanced</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-[#0A0A0B] border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="text-sm font-mono tracking-widest uppercase text-primary">Advanced Analysis</DialogTitle>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as 'sweep' | 'montecarlo')} className="w-full mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sweep">Sweep Analysis</TabsTrigger>
            <TabsTrigger value="montecarlo">Tolerance (Monte Carlo)</TabsTrigger>
          </TabsList>

        <TabsContent value="sweep">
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
                {template.components.map(c => (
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

        {result && (
          <div className="mt-6 border border-border rounded-sm overflow-hidden h-[300px]">
            {result.results.length === 0 || result.results[0].metric_value === undefined ? (
              <div className="h-full flex flex-col items-center justify-center text-xs font-mono text-muted-foreground bg-card/50 p-6 text-center">
                <span className="text-destructive mb-2">Simulation Failed or No Data</span>
                <p>The sweep did not return valid data for the selected metric.</p>
                <p className="mt-2 opacity-70">Check if the selected metric is applicable to this circuit, or try a different parameter range.</p>
              </div>
            ) : (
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
            )}
          </div>
        )}
        </TabsContent>
        <TabsContent value="montecarlo">
          <div className="grid grid-cols-4 gap-4 mt-4 items-end">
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
              <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Tolerance (%)</label>
              <Input type="number" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="h-8 text-xs font-mono" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Iterations</label>
              <Input type="number" value={iterations} onChange={(e) => setIterations(Number(e.target.value))} className="h-8 text-xs font-mono" />
            </div>
            <Button onClick={handleMonteCarlo} className="h-8 text-xs font-mono">Run Monte Carlo</Button>
          </div>

          {mcResult && (
            <div className="mt-6 border border-border rounded-sm overflow-hidden h-[300px]">
              {mcValues.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-xs font-mono text-muted-foreground bg-card/50 p-6 text-center">
                  <span className="text-destructive mb-2">Simulation Failed or No Data</span>
                  <p>The Monte Carlo simulation did not return valid data for the selected metric.</p>
                  <p className="mt-2 opacity-70">Check if the selected metric is applicable to this circuit.</p>
                </div>
              ) : hasZeroVariance ? (
                <div className="h-full flex flex-col items-center justify-center text-xs font-mono text-muted-foreground bg-card/50 p-6 text-center">
                  <span className="text-destructive mb-2">Zero Variance Detected</span>
                  <p>All iterations returned the exact same value: <strong>{mcMin}</strong>.</p>
                  <p className="mt-2 opacity-70">This usually means the selected metric is not affected by the components currently subject to tolerance, or the calculation does not vary with component changes.</p>
                </div>
              ) : (
                <Suspense fallback={<div className="h-full flex items-center justify-center text-xs font-mono text-muted-foreground">Loading plot...</div>}>
                  <Plot
                    data={[{
                      x: mcValues,
                      type: 'histogram',
                      marker: { color: '#00BFFF' },
                      name: 'Distribution',
                    }]}
                    layout={{
                      paper_bgcolor: '#0A0A0B',
                      plot_bgcolor: '#0A0A0B',
                      font: { family: 'JetBrains Mono', color: '#E0E0E0', size: 10 },
                      margin: { l: 50, r: 20, t: 30, b: 40 },
                      xaxis: { title: { text: mcResult.metric.includes('Av_midband') ? 'Gain (V/V)' : AVAILABLE_METRICS.find(m => m.value === mcResult.metric)?.label || mcResult.metric }, gridcolor: '#2A2A2D' },
                      yaxis: { title: { text: 'Count' }, gridcolor: '#2A2A2D' },
                      height: 300,
                    }}
                    config={{ displayModeBar: false, responsive: true }}
                    style={{ width: '100%', height: '100%' }}
                  />
                </Suspense>
              )}
            </div>
          )}
        </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}