/**
 * PlotPane — Calibrated Plotly.js charts for Bode, Ic-Vce, and transient plots.
 */
import React, { lazy, Suspense, useMemo, useState, useDeferredValue } from 'react';
import { Maximize2, Activity, BarChart2, Waves, Sliders } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FrequencyPoint, IcVcePoint, TransientPoint, XYPlot } from '@/types/circuit';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Dynamic import of Plotly
const Plot = lazy(() => import('react-plotly.js'));

const PLOT_BG = 'transparent';
const GRID_COLOR = 'rgba(240, 243, 246, 0.08)';
const ZERO_LINE_COLOR = 'rgba(240, 243, 246, 0.16)';
const PRIMARY = '#10b981'; // Phosphor Green
const SECONDARY = '#38bdf8'; // Oscilloscope Sky
const ACCENT_AMBER = '#f59e0b';
const TEXT_COLOR = '#f0f2f5';
const MUTED = '#9ca3af';

const commonLayout: Partial<Plotly.Layout> = {
  paper_bgcolor: PLOT_BG,
  plot_bgcolor: PLOT_BG,
  font: { family: 'Inter, -apple-system, sans-serif', color: TEXT_COLOR, size: 11 },
  margin: { l: 48, r: 16, t: 36, b: 44 },
  xaxis: {
    gridcolor: GRID_COLOR,
    zerolinecolor: ZERO_LINE_COLOR,
    showline: true,
    linecolor: GRID_COLOR,
    tickfont: { family: 'JetBrains Mono, monospace', size: 10, color: MUTED },
  },
  yaxis: {
    gridcolor: GRID_COLOR,
    zerolinecolor: ZERO_LINE_COLOR,
    showline: true,
    linecolor: GRID_COLOR,
    tickfont: { family: 'JetBrains Mono, monospace', size: 10, color: MUTED },
  },
  legend: {
    orientation: 'h',
    yanchor: 'top',
    y: -0.2,
    xanchor: 'center',
    x: 0.5,
    font: { size: 10, family: 'Inter, sans-serif', color: MUTED },
    bgcolor: 'transparent',
  },
};

interface PlotPaneProps {
  frequencyResponse: FrequencyPoint[];
  icVceCurves: IcVcePoint[][];
  transient: TransientPoint[];
  xyPlots?: XYPlot[];
  operatingPoint?: { Vce: number; Ic: number };
  showIcVce: boolean;
  showCustomPlots?: boolean;
  activePlotTab?: 'all' | 'bode' | 'transient' | 'icvce';
  onActivePlotTabChange?: (tab: 'all' | 'bode' | 'transient' | 'icvce') => void;
  hideFilterBar?: boolean;
}

function ChartSkeleton() {
  return (
    <div className="border border-border/60 bg-card/60 rounded-lg p-3 min-h-[280px] flex flex-col justify-between animate-pulse">
      <div className="h-4 w-36 bg-secondary/60 rounded" />
      <div className="flex-1 my-4 flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Initializing waveform engine...</span>
      </div>
      <div className="h-3 w-48 bg-secondary/40 rounded self-center" />
    </div>
  );
}

export function PlotPane({
  frequencyResponse,
  icVceCurves,
  transient,
  xyPlots,
  operatingPoint,
  showIcVce,
  showCustomPlots,
  activePlotTab: controlledPlotTab,
  onActivePlotTabChange,
  hideFilterBar,
}: PlotPaneProps) {
  const deferredFreqResponse = useDeferredValue(frequencyResponse);
  const deferredIcVceCurves = useDeferredValue(icVceCurves);
  const deferredTransient = useDeferredValue(transient);
  const deferredXyPlots = useDeferredValue(xyPlots);

  const [internalPlotTab, setInternalPlotTab] = useState<'all' | 'bode' | 'transient' | 'icvce'>('all');
  const activePlotTab = controlledPlotTab ?? internalPlotTab;
  const setActivePlotTab = (tab: 'all' | 'bode' | 'transient' | 'icvce') => {
    setInternalPlotTab(tab);
    onActivePlotTabChange?.(tab);
  };
  const [expandedPlot, setExpandedPlot] = useState<{ title: string; data: any[]; layout: any } | null>(null);
  const [oscilloscopeMode, setOscilloscopeMode] = useState(false);
  const [timePerDiv, setTimePerDiv] = useState(1);
  const [voltsPerDiv, setVoltsPerDiv] = useState(100);

  const bodeData = useMemo(() => {
    const freqs = deferredFreqResponse.map((p) => p.frequency);
    const mag = deferredFreqResponse.map((p) => p.magnitude_db);
    const phase = deferredFreqResponse.map((p) => p.phase_deg);
    return { freqs, mag, phase };
  }, [deferredFreqResponse]);

  const plotConfig: Partial<Plotly.Config> = { displayModeBar: false, responsive: true, scrollZoom: false };

  const bodeMagData = [
    {
      x: bodeData.freqs,
      y: bodeData.mag,
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: { color: PRIMARY, width: 2 },
      name: '|H(f)| dB',
    },
  ];
  const bodeMagLayout = {
    ...commonLayout,
    title: { text: 'Bode magnitude response', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: {
      ...commonLayout.xaxis,
      type: 'log' as const,
      title: { text: 'Frequency (Hz)', font: { size: 11, color: MUTED } },
    },
    yaxis: {
      ...commonLayout.yaxis,
      title: { text: 'Magnitude (dB)', font: { size: 11, color: MUTED } },
    },
    showlegend: false,
  };

  const bodePhaseData = [
    {
      x: bodeData.freqs,
      y: bodeData.phase,
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: { color: SECONDARY, width: 2 },
      name: '∠H(f) °',
    },
  ];
  const bodePhaseLayout = {
    ...commonLayout,
    title: { text: 'Bode phase response', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: {
      ...commonLayout.xaxis,
      type: 'log' as const,
      title: { text: 'Frequency (Hz)', font: { size: 11, color: MUTED } },
    },
    yaxis: {
      ...commonLayout.yaxis,
      title: { text: 'Phase (°)', font: { size: 11, color: MUTED } },
    },
    showlegend: false,
  };

  const icVceData = [
    ...deferredIcVceCurves.map((curve, i) => ({
      x: curve.map((p) => p.Vce),
      y: curve.map((p) => p.Ic),
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: {
        color: `hsl(160, 65%, ${32 + Math.min(45, i * 6)}%)`,
        width: i === deferredIcVceCurves.length - 1 ? 2 : 1.4,
      },
      name: `I_B = ${curve[0]?.Ib?.toFixed(0)} µA`,
    })),
    ...(operatingPoint
      ? [
          {
            x: [operatingPoint.Vce],
            y: [operatingPoint.Ic],
            type: 'scatter' as const,
            mode: 'markers' as const,
            marker: { color: ACCENT_AMBER, size: 8, symbol: 'cross' },
            name: 'Q-point',
          },
        ]
      : []),
  ];
  const icVceLayout = {
    ...commonLayout,
    title: { text: 'Output characteristics (I_C vs V_CE)', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: {
      ...commonLayout.xaxis,
      title: { text: 'Collector-emitter voltage V_CE (V)', font: { size: 11, color: MUTED } },
    },
    yaxis: {
      ...commonLayout.yaxis,
      title: { text: 'Collector current I_C (mA)', font: { size: 11, color: MUTED } },
    },
    showlegend: true,
  };

  const transientData = [
    {
      x: deferredTransient.map((p) => p.time),
      y: deferredTransient.map((p) => p.v_in),
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: { color: MUTED, width: 1.5, dash: 'dot' },
      name: 'V_in (mV)',
    },
    {
      x: deferredTransient.map((p) => p.time),
      y: deferredTransient.map((p) => p.v_out),
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: { color: PRIMARY, width: 2 },
      name: 'V_out (mV)',
    },
  ];
  const transientLayout = {
    ...commonLayout,
    title: { text: 'Transient signal response', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: {
      ...commonLayout.xaxis,
      title: { text: 'Time (ms)', font: { size: 11, color: MUTED } },
    },
    yaxis: {
      ...commonLayout.yaxis,
      title: { text: 'Voltage (mV)', font: { size: 11, color: MUTED } },
    },
    showlegend: true,
  };

  const showBode = (activePlotTab === 'all' || activePlotTab === 'bode') && deferredFreqResponse.length > 0;
  const showIcVcePlots = (activePlotTab === 'all' || activePlotTab === 'icvce') && showIcVce && deferredIcVceCurves.length > 0;
  const showTransientPlot = (activePlotTab === 'all' || activePlotTab === 'transient') && deferredTransient.length > 0;

  return (
    <TooltipProvider>
      <div className="h-full flex flex-col overflow-hidden bg-background">
        {/* Subtle Plot Filter */}
        {!hideFilterBar && (
          <div className="px-3 py-1 border-b border-border/40 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
              <button
                onClick={() => setActivePlotTab('all')}
                className={`text-[11px] px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                  activePlotTab === 'all'
                    ? 'bg-secondary text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                All plots
              </button>
              {deferredFreqResponse.length > 0 && (
                <button
                  onClick={() => setActivePlotTab('bode')}
                  className={`text-[11px] px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                    activePlotTab === 'bode'
                      ? 'bg-secondary text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Bode
                </button>
              )}
              {deferredTransient.length > 0 && (
                <button
                  onClick={() => setActivePlotTab('transient')}
                  className={`text-[11px] px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                    activePlotTab === 'transient'
                      ? 'bg-secondary text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Transient
                </button>
              )}
              {showIcVce && deferredIcVceCurves.length > 0 && (
                <button
                  onClick={() => setActivePlotTab('icvce')}
                  className={`text-[11px] px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                    activePlotTab === 'icvce'
                      ? 'bg-secondary text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  I_C vs V_CE
                </button>
              )}
            </div>
          </div>
        )}

        {/* Charts Scroll Container */}
        <Suspense fallback={<ChartSkeleton />}>
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
            {/* Bode Magnitude */}
            {showBode && (
              <div className="border border-border/60 bg-card/60 rounded-lg relative group p-2 min-h-[280px] flex flex-col transition-colors hover:border-border">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() =>
                        setExpandedPlot({
                          title: 'Bode magnitude response',
                          data: bodeMagData,
                          layout: bodeMagLayout,
                        })
                      }
                      className="absolute top-2.5 right-2.5 p-1 rounded bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/60 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      aria-label="Enlarge plot"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Enlarge plot</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex-1 min-h-[240px] relative">
                  <Plot
                    data={bodeMagData}
                    layout={{ ...bodeMagLayout, autosize: true }}
                    useResizeHandler={true}
                    config={plotConfig}
                    style={{ width: '100%', height: '100%', position: 'absolute' }}
                  />
                </div>
              </div>
            )}

            {/* Bode Phase */}
            {showBode && (
              <div className="border border-border/60 bg-card/60 rounded-lg relative group p-2 min-h-[280px] flex flex-col transition-colors hover:border-border">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() =>
                        setExpandedPlot({
                          title: 'Bode phase response',
                          data: bodePhaseData,
                          layout: bodePhaseLayout,
                        })
                      }
                      className="absolute top-2.5 right-2.5 p-1 rounded bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/60 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      aria-label="Enlarge plot"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Enlarge plot</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex-1 min-h-[240px] relative">
                  <Plot
                    data={bodePhaseData}
                    layout={{ ...bodePhaseLayout, autosize: true }}
                    useResizeHandler={true}
                    config={plotConfig}
                    style={{ width: '100%', height: '100%', position: 'absolute' }}
                  />
                </div>
              </div>
            )}

            {/* Transient Signal */}
            {showTransientPlot && (
              <div className="border border-border/60 bg-card/60 rounded-lg relative group p-2 min-h-[280px] flex flex-col transition-colors hover:border-border">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() =>
                        setExpandedPlot({
                          title: 'Transient signal response',
                          data: transientData,
                          layout: transientLayout,
                        })
                      }
                      className="absolute top-2.5 right-2.5 p-1 rounded bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/60 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      aria-label="Enlarge plot"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Enlarge plot</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex-1 min-h-[240px] relative">
                  <Plot
                    data={transientData}
                    layout={{ ...transientLayout, autosize: true }}
                    useResizeHandler={true}
                    config={plotConfig}
                    style={{ width: '100%', height: '100%', position: 'absolute' }}
                  />
                </div>
              </div>
            )}

            {/* Ic-Vce Curves */}
            {showIcVcePlots && (
              <div className="border border-border/60 bg-card/60 rounded-lg relative group p-2 min-h-[280px] flex flex-col transition-colors hover:border-border">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() =>
                        setExpandedPlot({
                          title: 'Output characteristics (I_C vs V_CE)',
                          data: icVceData,
                          layout: icVceLayout,
                        })
                      }
                      className="absolute top-2.5 right-2.5 p-1 rounded bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/60 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      aria-label="Enlarge plot"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Enlarge plot</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex-1 min-h-[240px] relative">
                  <Plot
                    data={icVceData}
                    layout={{ ...icVceLayout, autosize: true }}
                    useResizeHandler={true}
                    config={plotConfig}
                    style={{ width: '100%', height: '100%', position: 'absolute' }}
                  />
                </div>
              </div>
            )}

            {/* Custom XY Plots */}
            {showCustomPlots &&
              deferredXyPlots &&
              deferredXyPlots.map((plot) => {
                const customData = plot.data.map((series, i) => ({
                  x: series.points.map((p) => p.x),
                  y: series.points.map((p) => p.y),
                  type: 'scatter' as const,
                  mode: 'lines' as const,
                  line: {
                    color: i === 0 ? PRIMARY : i === 1 ? SECONDARY : ACCENT_AMBER,
                    width: 2,
                  },
                  name: series.name,
                }));
                const customLayout = {
                  ...commonLayout,
                  title: { text: plot.title, font: { size: 12, color: TEXT_COLOR } },
                  xaxis: { ...commonLayout.xaxis, title: { text: plot.xLabel, font: { size: 10, color: MUTED } } },
                  yaxis: { ...commonLayout.yaxis, title: { text: plot.yLabel, font: { size: 10, color: MUTED } } },
                  height: 240,
                  showlegend: plot.data.length > 1,
                };
                return (
                  <div
                    key={plot.id}
                    className="border border-border/60 bg-card/60 rounded-lg relative group p-2 min-h-[280px] flex flex-col transition-colors hover:border-border"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() =>
                            setExpandedPlot({
                              title: plot.title,
                              data: customData,
                              layout: customLayout,
                            })
                          }
                          className="absolute top-2.5 right-2.5 p-1 rounded bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/60 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                          aria-label="Enlarge plot"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Enlarge plot</p>
                      </TooltipContent>
                    </Tooltip>
                    <div className="flex-1 min-h-[240px] relative">
                      <Plot
                        data={customData}
                        layout={{ ...customLayout, autosize: true }}
                        useResizeHandler={true}
                        config={plotConfig}
                        style={{ width: '100%', height: '100%', position: 'absolute' }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Enlarge Plot Dialog */}
          <Dialog open={expandedPlot !== null} onOpenChange={(open) => !open && setExpandedPlot(null)}>
            <DialogContent className="max-w-[90vw] w-[1200px] h-[85vh] bg-card border-border text-foreground flex flex-col">
              <DialogHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
                  <DialogTitle className="text-sm font-medium text-foreground">
                    {expandedPlot?.title}
                  </DialogTitle>
                  {expandedPlot?.title?.includes('Transient') && (
                    <div className="flex flex-wrap items-center gap-3">
                      {oscilloscopeMode && (
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-muted-foreground font-mono">Time/div</span>
                            <Select value={timePerDiv.toString()} onValueChange={(v) => setTimePerDiv(Number(v))}>
                              <SelectTrigger className="h-7 w-[84px] text-xs font-mono">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="0.1">100 µs</SelectItem>
                                <SelectItem value="0.5">500 µs</SelectItem>
                                <SelectItem value="1">1 ms</SelectItem>
                                <SelectItem value="2">2 ms</SelectItem>
                                <SelectItem value="5">5 ms</SelectItem>
                                <SelectItem value="10">10 ms</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-muted-foreground font-mono">Volts/div</span>
                            <Select value={voltsPerDiv.toString()} onValueChange={(v) => setVoltsPerDiv(Number(v))}>
                              <SelectTrigger className="h-7 w-[84px] text-xs font-mono">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="10">10 mV</SelectItem>
                                <SelectItem value="50">50 mV</SelectItem>
                                <SelectItem value="100">100 mV</SelectItem>
                                <SelectItem value="200">200 mV</SelectItem>
                                <SelectItem value="500">500 mV</SelectItem>
                                <SelectItem value="1000">1 V</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                      <Button
                        variant={oscilloscopeMode ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setOscilloscopeMode(!oscilloscopeMode)}
                        className="h-7 text-xs gap-1.5 font-normal"
                      >
                        <Activity className="w-3.5 h-3.5" />
                        Oscilloscope mode
                      </Button>
                    </div>
                  )}
                </div>
              </DialogHeader>
              <div className="flex-1 overflow-hidden mt-2">
                {expandedPlot && (
                  <Plot
                    data={
                      oscilloscopeMode && expandedPlot.title?.includes('Transient')
                        ? expandedPlot.data.map((d: any) => ({
                            ...d,
                            line: { ...d.line, color: d.name.includes('V_out') ? '#10b981' : '#38bdf8' },
                          }))
                        : expandedPlot.data
                    }
                    layout={{
                      ...expandedPlot.layout,
                      height: undefined,
                      autosize: true,
                      plot_bgcolor: oscilloscopeMode && expandedPlot.title?.includes('Transient') ? '#0c1015' : expandedPlot.layout.plot_bgcolor,
                      paper_bgcolor: oscilloscopeMode && expandedPlot.title?.includes('Transient') ? '#0c1015' : expandedPlot.layout.paper_bgcolor,
                      xaxis: {
                        ...expandedPlot.layout.xaxis,
                        gridcolor: oscilloscopeMode && expandedPlot.title?.includes('Transient') ? '#1e293b' : expandedPlot.layout.xaxis?.gridcolor,
                        ...(oscilloscopeMode && expandedPlot.title?.includes('Transient')
                          ? { dtick: timePerDiv }
                          : {}),
                      },
                      yaxis: {
                        ...expandedPlot.layout.yaxis,
                        gridcolor: oscilloscopeMode && expandedPlot.title?.includes('Transient') ? '#1e293b' : expandedPlot.layout.yaxis?.gridcolor,
                        ...(oscilloscopeMode && expandedPlot.title?.includes('Transient')
                          ? { dtick: voltsPerDiv }
                          : {}),
                      },
                    }}
                    useResizeHandler={true}
                    config={{ ...plotConfig, displayModeBar: false }}
                    style={{ width: '100%', height: '100%' }}
                  />
                )}
              </div>
            </DialogContent>
          </Dialog>
        </Suspense>
      </div>
    </TooltipProvider>
  );
}
