import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SlidersHorizontal, Play } from 'lucide-react';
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
  { label: 'Voltage Gain (A_v)', value: 'small_signal.Av_midband' },
  { label: 'Input Impedance (Z_in)', value: 'small_signal.Zin' },
  { label: 'Output Impedance (Z_out)', value: 'small_signal.Zout' },
  { label: 'Transconductance (g_m)', value: 'small_signal.gm' },
  { label: 'Input Dynamic Resistance (r_π)', value: 'small_signal.r_pi' },
  { label: 'Collector Current (I_C)', value: 'dc_bias.Ic' },
  { label: 'Base Current (I_B)', value: 'dc_bias.Ib' },
  { label: 'Collector-Emitter Voltage (V_CE)', value: 'dc_bias.Vce' },
  { label: 'Collector Voltage (V_C)', value: 'dc_bias.Vc' },
  { label: 'Emitter Voltage (V_E)', value: 'dc_bias.Ve' },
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

  const mcValues = mcResult ? mcResult.results.map((r) => r.metric_value).filter((v) => v !== undefined) as number[] : [];
  const mcMin = mcValues.length > 0 ? Math.min(...mcValues) : 0;
  const mcMax = mcValues.length > 0 ? Math.max(...mcValues) : 0;
  const hasZeroVariance = mcValues.length > 0 && mcMin === mcMax;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5 font-normal">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Parametric analysis</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-card border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="text-sm font-medium text-foreground flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            Parametric & tolerance analysis
          </DialogTitle>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as 'sweep' | 'montecarlo')} className="w-full mt-2">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
            <TabsTrigger value="sweep" className="text-xs">Parameter sweep</TabsTrigger>
            <TabsTrigger value="montecarlo" className="text-xs">Monte Carlo tolerance</TabsTrigger>
          </TabsList>

          <TabsContent value="sweep" className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-muted-foreground font-medium">Metric</label>
                <Select value={metric} onValueChange={setMetric}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_METRICS.map((m) => (
                      <SelectItem key={m.value} value={m.value} className="text-xs">
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Parameter</label>
                <Select value={param} onValueChange={setParam}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Parameter" />
                  </SelectTrigger>
                  <SelectContent>
                    {template.components.map((c) => (
                      <SelectItem key={c.id} value={c.id} className="text-xs">
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Range [Min, Max]</label>
                <div className="flex gap-1.5">
                  <Input
                    type="number"
                    value={min}
                    onChange={(e) => setMin(Number(e.target.value))}
                    className="h-8 text-xs px-2"
                    placeholder="Min"
                  />
                  <Input
                    type="number"
                    value={max}
                    onChange={(e) => setMax(Number(e.target.value))}
                    className="h-8 text-xs px-2"
                    placeholder="Max"
                  />
                </div>
              </div>

              <div>
                <Button onClick={handleSweep} size="sm" className="h-8 w-full text-xs gap-1.5 font-normal">
                  <Play className="w-3.5 h-3.5" />
                  Run sweep
                </Button>
              </div>
            </div>

            {result && (
              <div className="h-[280px] w-full border border-border/60 rounded-lg p-2 bg-background/50">
                <Suspense fallback={<div className="h-full flex items-center justify-center text-xs text-muted-foreground">Rendering sweep plot...</div>}>
                  <Plot
                    data={[
                      {
                        x: result.points.map((p) => p.param_value),
                        y: result.points.map((p) => p.metric_value),
                        type: 'scatter',
                        mode: 'lines+markers',
                        line: { color: '#10b981', width: 2 },
                        marker: { color: '#10b981', size: 5 },
                      },
                    ]}
                    layout={{
                      autosize: true,
                      margin: { l: 48, r: 16, t: 24, b: 36 },
                      paper_bgcolor: 'transparent',
                      plot_bgcolor: 'transparent',
                      font: { family: 'Inter, sans-serif', color: '#f0f2f5', size: 10 },
                      xaxis: { title: { text: result.sweepParam, font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.06)' },
                      yaxis: { title: { text: result.metricPath.split('.').pop() || '', font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.06)' },
                    }}
                    useResizeHandler={true}
                    style={{ width: '100%', height: '100%' }}
                    config={{ displayModeBar: false }}
                  />
                </Suspense>
              </div>
            )}
          </TabsContent>

          <TabsContent value="montecarlo" className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-muted-foreground font-medium">Metric</label>
                <Select value={metric} onValueChange={setMetric}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_METRICS.map((m) => (
                      <SelectItem key={m.value} value={m.value} className="text-xs">
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Tolerance (±%)</label>
                <Input
                  type="number"
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="h-8 text-xs px-2"
                />
              </div>

              <div>
                <Button onClick={handleMonteCarlo} size="sm" className="h-8 w-full text-xs gap-1.5 font-normal">
                  <Play className="w-3.5 h-3.5" />
                  Simulate
                </Button>
              </div>
            </div>

            {mcResult && (
              <div className="space-y-3">
                <div className="h-[240px] w-full border border-border/60 rounded-lg p-2 bg-background/50">
                  <Suspense fallback={<div className="h-full flex items-center justify-center text-xs text-muted-foreground">Rendering distribution...</div>}>
                    <Plot
                      data={[
                        {
                          x: mcValues,
                          type: 'histogram',
                          marker: { color: '#38bdf8' },
                          nbinsx: 25,
                        },
                      ]}
                      layout={{
                        autosize: true,
                        margin: { l: 48, r: 16, t: 24, b: 36 },
                        paper_bgcolor: 'transparent',
                        plot_bgcolor: 'transparent',
                        font: { family: 'Inter, sans-serif', color: '#f0f2f5', size: 10 },
                        xaxis: { title: { text: 'Value', font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.06)' },
                        yaxis: { title: { text: 'Count', font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.06)' },
                      }}
                      useResizeHandler={true}
                      style={{ width: '100%', height: '100%' }}
                      config={{ displayModeBar: false }}
                    />
                  </Suspense>
                </div>
                <div className="flex items-center justify-between text-xs px-2 text-muted-foreground font-mono">
                  <span>Iterations: {iterations}</span>
                  <span>Min: {mcMin.toPrecision(4)}</span>
                  <span>Max: {mcMax.toPrecision(4)}</span>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
