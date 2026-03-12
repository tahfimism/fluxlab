/**
 * PlotPane — Plotly.js charts for Bode, Ic-Vce, and transient plots.
 * Uses dynamic import to keep bundle light.
 */
import React, { lazy, Suspense, useMemo, useState, useDeferredValue } from 'react';
import { Maximize2, Activity } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FrequencyPoint, IcVcePoint, TransientPoint, XYPlot } from '@/types/circuit';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Dynamic import of Plotly
const Plot = lazy(() => import('react-plotly.js'));

const PLOT_BG = 'transparent'; // Let CSS variables handle background where possible, or use specific color
const GRID_COLOR = 'hsl(215, 19%, 27%)'; // --border / --grid
const PRIMARY = 'hsl(158, 64%, 52%)'; // --primary (emerald)
const SECONDARY = 'hsl(189, 94%, 43%)'; // --accent (cyan)
const TEXT_COLOR = 'hsl(210, 40%, 98%)'; // --foreground
const MUTED = 'hsl(215, 20%, 65%)'; // --muted-foreground

const commonLayout: Partial<Plotly.Layout> = {
  paper_bgcolor: PLOT_BG,
  plot_bgcolor: PLOT_BG,
  font: { family: 'Inter, sans-serif', color: TEXT_COLOR, size: 11 },
  margin: { l: 50, r: 20, t: 40, b: 50 },
  xaxis: { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR, showline: true, linecolor: GRID_COLOR },
  yaxis: { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR, showline: true, linecolor: GRID_COLOR },
  legend: { orientation: 'h', yanchor: 'top', y: -0.2, xanchor: 'center', x: 0.5, font: { size: 10, family: 'Inter, sans-serif' }, bgcolor: 'transparent' }
};

interface PlotPaneProps {
  frequencyResponse: FrequencyPoint[];
  icVceCurves: IcVcePoint[][];
  transient: TransientPoint[];
  xyPlots?: XYPlot[];
  operatingPoint?: { Vce: number; Ic: number };
  showIcVce: boolean;
  showCustomPlots?: boolean;
}

export function PlotPane({ frequencyResponse, icVceCurves, transient, xyPlots, operatingPoint, showIcVce, showCustomPlots }: PlotPaneProps) {
  const deferredFreqResponse = useDeferredValue(frequencyResponse);
  const deferredIcVceCurves = useDeferredValue(icVceCurves);
  const deferredTransient = useDeferredValue(transient);
  const deferredXyPlots = useDeferredValue(xyPlots);

  const [expandedPlot, setExpandedPlot] = useState<{ title: string, data: any[], layout: any } | null>(null);
  const [oscilloscopeMode, setOscilloscopeMode] = useState(false);
  const [timePerDiv, setTimePerDiv] = useState(1); // Default 1ms/div
  const [voltsPerDiv, setVoltsPerDiv] = useState(100); // Default 100mV/div

  const bodeData = useMemo(() => {
    const freqs = deferredFreqResponse.map(p => p.frequency);
    const mag = deferredFreqResponse.map(p => p.magnitude_db);
    const phase = deferredFreqResponse.map(p => p.phase_deg);
    return { freqs, mag, phase };
  }, [deferredFreqResponse]);

  const plotConfig: Partial<Plotly.Config> = { displayModeBar: false, responsive: true };

  const bodeMagData = [{
    x: bodeData.freqs,
    y: bodeData.mag,
    type: 'scatter' as const,
    mode: 'lines' as const,
    line: { color: PRIMARY, width: 2 },
    name: '|H(f)| dB',
  }];
  const bodeMagLayout = {
    ...commonLayout,
    title: { text: 'Bode — Magnitude', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: { ...commonLayout.xaxis, type: 'log' as const, title: { text: 'Frequency (Hz)', font: { size: 11, family: 'Inter, sans-serif' } } },
    yaxis: { ...commonLayout.yaxis, title: { text: 'Magnitude (dB)', font: { size: 11, family: 'Inter, sans-serif' } } },
    height: undefined, // Let responsive container handle height
    showlegend: false,
  };

  const bodePhaseData = [{
    x: bodeData.freqs,
    y: bodeData.phase,
    type: 'scatter' as const,
    mode: 'lines' as const,
    line: { color: SECONDARY, width: 2 },
    name: '∠H(f) °',
  }];
  const bodePhaseLayout = {
    ...commonLayout,
    title: { text: 'Bode — Phase', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: { ...commonLayout.xaxis, type: 'log' as const, title: { text: 'Frequency (Hz)', font: { size: 11, family: 'Inter, sans-serif' } } },
    yaxis: { ...commonLayout.yaxis, title: { text: 'Phase (°)', font: { size: 11, family: 'Inter, sans-serif' } } },
    height: undefined,
    showlegend: false,
  };

  const icVceData = [
    ...deferredIcVceCurves.map((curve, i) => ({
      x: curve.map(p => p.Vce),
      y: curve.map(p => p.Ic),
      type: 'scatter' as const,
      mode: 'lines' as const,
      line: { color: `hsl(${12 + i * 40}, 80%, 55%)`, width: 1.5 },
      name: `Ib=${curve[0]?.Ib?.toFixed(0)}µA`,
    })),
    ...(operatingPoint ? [{
      x: [operatingPoint.Vce],
      y: [operatingPoint.Ic],
      type: 'scatter' as const,
      mode: 'markers' as const,
      marker: { color: PRIMARY, size: 10, symbol: 'x' },
      name: 'Q-point',
    }] : []),
  ];
  const icVceLayout = {
    ...commonLayout,
    title: { text: 'Ic vs Vce', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: { ...commonLayout.xaxis, title: { text: 'Vce (V)', font: { size: 11, family: 'Inter, sans-serif' } } },
    yaxis: { ...commonLayout.yaxis, title: { text: 'Ic (mA)', font: { size: 11, family: 'Inter, sans-serif' } } },
    height: undefined,
    showlegend: true,
  };

  const transientData = [
    { x: deferredTransient.map(p => p.time), y: deferredTransient.map(p => p.v_in), type: 'scatter' as const, mode: 'lines' as const, line: { color: MUTED, width: 1 }, name: 'V_in (mV)' },
    { x: deferredTransient.map(p => p.time), y: deferredTransient.map(p => p.v_out), type: 'scatter' as const, mode: 'lines' as const, line: { color: PRIMARY, width: 2 }, name: 'V_out (mV)' },
  ];
  const transientLayout = {
    ...commonLayout,
    title: { text: 'Transient Response', font: { size: 12, color: TEXT_COLOR, family: 'Inter, sans-serif' } },
    xaxis: { ...commonLayout.xaxis, title: { text: 'Time (ms)', font: { size: 11, family: 'Inter, sans-serif' } } },
    yaxis: { ...commonLayout.yaxis, title: { text: 'Voltage (mV)', font: { size: 11, family: 'Inter, sans-serif' } } },
    height: undefined,
    showlegend: true,
  };

  return (
    <TooltipProvider>
    <Suspense fallback={<div className="flex items-center justify-center h-full text-muted-foreground font-mono text-xs">Loading charts...</div>}>
      <div className="flex flex-col gap-4 h-full overflow-y-auto p-4 bg-background">
        {/* Bode Magnitude */}
        {deferredFreqResponse.length > 0 && (
          <div className="border-border/40 bg-card rounded-xl relative group p-2 shadow-sm border overflow-hidden resize-y min-h-[300px] flex flex-col">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setExpandedPlot({ title: 'Bode — Magnitude', data: bodeMagData, layout: bodeMagLayout })}
                  className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-muted border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Enlarge plot</p>
              </TooltipContent>
            </Tooltip>
            <div className="flex-1 min-h-0 relative">
              <Plot
                data={bodeMagData}
                layout={{...bodeMagLayout, autosize: true}}
                useResizeHandler={true}
                config={plotConfig}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
              />
            </div>
          </div>
        )}

        {/* Bode Phase */}
        {deferredFreqResponse.length > 0 && (
          <div className="border-border/40 bg-card rounded-xl relative group p-2 shadow-sm border overflow-hidden resize-y min-h-[300px] flex flex-col">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setExpandedPlot({ title: 'Bode — Phase', data: bodePhaseData, layout: bodePhaseLayout })}
                  className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-muted border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Enlarge plot</p>
              </TooltipContent>
            </Tooltip>
            <div className="flex-1 min-h-0 relative">
              <Plot
                data={bodePhaseData}
                layout={{...bodePhaseLayout, autosize: true}}
                useResizeHandler={true}
                config={plotConfig}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
              />
            </div>
          </div>
        )}

        {/* Ic-Vce Curves */}
        {showIcVce && deferredIcVceCurves.length > 0 && (
          <div className="border-border/40 bg-card rounded-xl relative group p-2 shadow-sm border overflow-hidden resize-y min-h-[300px] flex flex-col">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setExpandedPlot({ title: 'Ic vs Vce', data: icVceData, layout: icVceLayout })}
                  className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-muted border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Enlarge plot</p>
              </TooltipContent>
            </Tooltip>
            <div className="flex-1 min-h-0 relative">
              <Plot
                data={icVceData}
                layout={{...icVceLayout, autosize: true}}
                useResizeHandler={true}
                config={plotConfig}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
              />
            </div>
          </div>
        )}

        {/* Custom XY Plots */}
        {showCustomPlots && deferredXyPlots && deferredXyPlots.map((plot) => {
          const customData = plot.data.map((series, i) => ({
            x: series.points.map(p => p.x),
            y: series.points.map(p => p.y),
            type: 'scatter' as const,
            mode: 'lines' as const,
            line: { color: i === 0 ? PRIMARY : i === 1 ? SECONDARY : `hsl(${12 + i * 40}, 80%, 55%)`, width: 2 },
            name: series.name,
          }));
          const customLayout = {
            ...commonLayout,
            title: { text: plot.title, font: { size: 11, color: TEXT_COLOR } },
            xaxis: { ...commonLayout.xaxis, title: { text: plot.xLabel, font: { size: 10 } } },
            yaxis: { ...commonLayout.yaxis, title: { text: plot.yLabel, font: { size: 10 } } },
            height: 220,
            showlegend: plot.data.length > 1,
            legend: { font: { size: 8 }, bgcolor: 'transparent' },
          };
          return (
            <div key={plot.id} className="border-border/40 bg-card rounded-xl relative group p-2 shadow-sm border overflow-hidden resize-y min-h-[300px] flex flex-col">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setExpandedPlot({ title: plot.title, data: customData, layout: customLayout })}
                    className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-muted border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Enlarge plot</p>
                </TooltipContent>
              </Tooltip>
              <div className="flex-1 min-h-0 relative">
                <Plot
                  data={customData}
                  layout={{...customLayout, autosize: true}}
                  useResizeHandler={true}
                  config={plotConfig}
                  style={{ width: '100%', height: '100%', position: 'absolute' }}
                />
              </div>
            </div>
          );
        })}

        {/* Transient */}
        {deferredTransient.length > 0 && (
          <div className="border-border/40 bg-card rounded-xl relative group p-2 shadow-sm border overflow-hidden resize-y min-h-[300px] flex flex-col">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setExpandedPlot({ title: 'Transient Response', data: transientData, layout: transientLayout })}
                  className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-muted border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Enlarge plot</p>
              </TooltipContent>
            </Tooltip>
            <div className="flex-1 min-h-0 relative">
              <Plot
                data={transientData}
                layout={{...transientLayout, autosize: true}}
                useResizeHandler={true}
                config={plotConfig}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
              />
            </div>
          </div>
        )}
      </div>

      <Dialog open={expandedPlot !== null} onOpenChange={(open) => !open && setExpandedPlot(null)}>
        <DialogContent className="max-w-[90vw] w-[1200px] h-[85vh] bg-[#0A0A0B] border-border text-foreground flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between pr-8">
              <DialogTitle className="text-sm font-mono tracking-widest uppercase text-primary">
                {expandedPlot?.title}
              </DialogTitle>
              {expandedPlot?.title === 'Transient Response' && (
                <div className="flex items-center gap-4">
                  {oscilloscopeMode && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground">TIME/DIV</span>
                        <Select value={timePerDiv.toString()} onValueChange={(v) => setTimePerDiv(Number(v))}>
                          <SelectTrigger className="h-7 w-[80px] text-[10px] font-mono">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0.1">100µs</SelectItem>
                            <SelectItem value="0.5">500µs</SelectItem>
                            <SelectItem value="1">1ms</SelectItem>
                            <SelectItem value="2">2ms</SelectItem>
                            <SelectItem value="5">5ms</SelectItem>
                            <SelectItem value="10">10ms</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground">VOLTS/DIV</span>
                        <Select value={voltsPerDiv.toString()} onValueChange={(v) => setVoltsPerDiv(Number(v))}>
                          <SelectTrigger className="h-7 w-[80px] text-[10px] font-mono">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10mV</SelectItem>
                            <SelectItem value="50">50mV</SelectItem>
                            <SelectItem value="100">100mV</SelectItem>
                            <SelectItem value="200">200mV</SelectItem>
                            <SelectItem value="500">500mV</SelectItem>
                            <SelectItem value="1000">1V</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  <Button
                    variant={oscilloscopeMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setOscilloscopeMode(!oscilloscopeMode)}
                    className="h-7 text-[10px] font-mono gap-1"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    Oscilloscope Mode
                  </Button>
                </div>
              )}
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden mt-4">
            {expandedPlot && (
              <Plot
                data={oscilloscopeMode && expandedPlot.title === 'Transient Response' ? expandedPlot.data.map((d: any) => ({ ...d, line: { ...d.line, color: d.name.includes('V_out') ? '#00FF00' : '#009900' } })) : expandedPlot.data}
                layout={{
                  ...expandedPlot.layout,
                  height: undefined,
                  autosize: true,
                  plot_bgcolor: oscilloscopeMode && expandedPlot.title === 'Transient Response' ? '#001a00' : expandedPlot.layout.plot_bgcolor,
                  paper_bgcolor: oscilloscopeMode && expandedPlot.title === 'Transient Response' ? '#001a00' : expandedPlot.layout.paper_bgcolor,
                  xaxis: {
                    ...expandedPlot.layout.xaxis,
                    gridcolor: oscilloscopeMode && expandedPlot.title === 'Transient Response' ? '#003300' : expandedPlot.layout.xaxis?.gridcolor,
                    ...(oscilloscopeMode && expandedPlot.title === 'Transient Response' ? {
                      dtick: timePerDiv,
                    } : {})
                  },
                  yaxis: {
                    ...expandedPlot.layout.yaxis,
                    gridcolor: oscilloscopeMode && expandedPlot.title === 'Transient Response' ? '#003300' : expandedPlot.layout.yaxis?.gridcolor,
                    ...(oscilloscopeMode && expandedPlot.title === 'Transient Response' ? {
                      dtick: voltsPerDiv,
                    } : {})
                  }
                }}
                useResizeHandler={true}
                config={{
                  ...plotConfig,
                  displayModeBar: false,
                }}
                style={{ width: '100%', height: '100%' }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Suspense>
    </TooltipProvider>
  );
}
