/**
 * PlotPane — Plotly.js charts for Bode, Ic-Vce, and transient plots.
 * Uses dynamic import to keep bundle light.
 */
import { lazy, Suspense, useMemo } from 'react';
import { FrequencyPoint, IcVcePoint, TransientPoint, XYPlot } from '@/types/circuit';
import { Skeleton } from '@/components/ui/skeleton';

// Dynamic import of Plotly
const Plot = lazy(() => import('react-plotly.js'));

const PLOT_BG = '#0A0A0B';
const GRID_COLOR = '#2A2A2D';
const PRIMARY = '#FF3300';
const SECONDARY = '#FFD700';
const TEXT_COLOR = '#E0E0E0';
const MUTED = '#666666';

const commonLayout: Partial<Plotly.Layout> = {
  paper_bgcolor: PLOT_BG,
  plot_bgcolor: PLOT_BG,
  font: { family: 'JetBrains Mono', color: TEXT_COLOR, size: 10 },
  margin: { l: 50, r: 20, t: 30, b: 40 },
  xaxis: { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR },
  yaxis: { gridcolor: GRID_COLOR, zerolinecolor: GRID_COLOR },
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
  const bodeData = useMemo(() => {
    const freqs = frequencyResponse.map(p => p.frequency);
    const mag = frequencyResponse.map(p => p.magnitude_db);
    const phase = frequencyResponse.map(p => p.phase_deg);
    return { freqs, mag, phase };
  }, [frequencyResponse]);

  const plotConfig: Partial<Plotly.Config> = { displayModeBar: false, responsive: true };

  return (
    <Suspense fallback={
      <div className="flex flex-col gap-2 h-full p-2">
        <Skeleton className="h-[200px] w-full rounded-sm" />
        <Skeleton className="h-[200px] w-full rounded-sm" />
        <Skeleton className="h-[220px] w-full rounded-sm" />
      </div>
    }>
      <div className="flex flex-col gap-2 h-full overflow-y-auto p-2">
        {/* Bode Magnitude */}
        {frequencyResponse.length > 0 && (
          <div className="border border-border rounded-sm">
            <Plot
              data={[{
                x: bodeData.freqs,
                y: bodeData.mag,
                type: 'scatter',
                mode: 'lines',
                line: { color: PRIMARY, width: 2 },
                name: '|H(f)| dB',
              }]}
              layout={{
                ...commonLayout,
                title: { text: 'Bode — Magnitude', font: { size: 11, color: TEXT_COLOR } },
                xaxis: { ...commonLayout.xaxis, type: 'log', title: { text: 'Frequency (Hz)', font: { size: 10 } } },
                yaxis: { ...commonLayout.yaxis, title: { text: 'Magnitude (dB)', font: { size: 10 } } },
                height: 200,
                showlegend: false,
              }}
              config={plotConfig}
              style={{ width: '100%' }}
            />
          </div>
        )}

        {/* Bode Phase */}
        {frequencyResponse.length > 0 && (
          <div className="border border-border rounded-sm">
            <Plot
              data={[{
                x: bodeData.freqs,
                y: bodeData.phase,
                type: 'scatter',
                mode: 'lines',
                line: { color: SECONDARY, width: 2 },
                name: '∠H(f) °',
              }]}
              layout={{
                ...commonLayout,
                title: { text: 'Bode — Phase', font: { size: 11, color: TEXT_COLOR } },
                xaxis: { ...commonLayout.xaxis, type: 'log', title: { text: 'Frequency (Hz)', font: { size: 10 } } },
                yaxis: { ...commonLayout.yaxis, title: { text: 'Phase (°)', font: { size: 10 } } },
                height: 200,
                showlegend: false,
              }}
              config={plotConfig}
              style={{ width: '100%' }}
            />
          </div>
        )}

        {/* Ic-Vce Curves */}
        {showIcVce && icVceCurves.length > 0 && (
          <div className="border border-border rounded-sm">
            <Plot
              data={[
                ...icVceCurves.map((curve, i) => ({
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
              ]}
              layout={{
                ...commonLayout,
                title: { text: 'Ic vs Vce', font: { size: 11, color: TEXT_COLOR } },
                xaxis: { ...commonLayout.xaxis, title: { text: 'Vce (V)', font: { size: 10 } } },
                yaxis: { ...commonLayout.yaxis, title: { text: 'Ic (mA)', font: { size: 10 } } },
                height: 220,
                showlegend: true,
                legend: { font: { size: 8 }, bgcolor: 'transparent' },
              }}
              config={plotConfig}
              style={{ width: '100%' }}
            />
          </div>
        )}

        {/* Custom XY Plots */}
        {showCustomPlots && xyPlots && xyPlots.map((plot) => (
          <div key={plot.id} className="border border-border rounded-sm">
            <Plot
              data={plot.data.map((series, i) => ({
                x: series.points.map(p => p.x),
                y: series.points.map(p => p.y),
                type: 'scatter',
                mode: 'lines',
                line: { color: i === 0 ? PRIMARY : i === 1 ? SECONDARY : `hsl(${12 + i * 40}, 80%, 55%)`, width: 2 },
                name: series.name,
              }))}
              layout={{
                ...commonLayout,
                title: { text: plot.title, font: { size: 11, color: TEXT_COLOR } },
                xaxis: { ...commonLayout.xaxis, title: { text: plot.xLabel, font: { size: 10 } } },
                yaxis: { ...commonLayout.yaxis, title: { text: plot.yLabel, font: { size: 10 } } },
                height: 220,
                showlegend: plot.data.length > 1,
                legend: { font: { size: 8 }, bgcolor: 'transparent' },
              }}
              config={plotConfig}
              style={{ width: '100%' }}
            />
          </div>
        ))}

        {/* Transient */}
        {transient.length > 0 && (
          <div className="border border-border rounded-sm">
            <Plot
              data={[
                { x: transient.map(p => p.time), y: transient.map(p => p.v_in), type: 'scatter', mode: 'lines', line: { color: MUTED, width: 1 }, name: 'V_in (mV)' },
                { x: transient.map(p => p.time), y: transient.map(p => p.v_out), type: 'scatter', mode: 'lines', line: { color: PRIMARY, width: 2 }, name: 'V_out (mV)' },
              ]}
              layout={{
                ...commonLayout,
                title: { text: 'Transient Response', font: { size: 11, color: TEXT_COLOR } },
                xaxis: { ...commonLayout.xaxis, title: { text: 'Time (ms)', font: { size: 10 } } },
                yaxis: { ...commonLayout.yaxis, title: { text: 'Voltage (mV)', font: { size: 10 } } },
                height: 200,
                showlegend: true,
                legend: { font: { size: 8 }, bgcolor: 'transparent' },
              }}
              config={plotConfig}
              style={{ width: '100%' }}
            />
          </div>
        )}
      </div>
    </Suspense>
  );
}
