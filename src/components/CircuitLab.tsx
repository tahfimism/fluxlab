/**
 * CircuitLab — main 3-pane layout for Red Sky Circuit Lab.
 */
import { useCircuitSolver } from '@/hooks/useCircuitSolver';
import { CircuitSelector } from '@/components/CircuitSelector';
import { ControlPanel } from '@/components/ControlPanel';
import { ResultsSummary } from '@/components/ResultsSummary';
import { DerivationPane } from '@/components/DerivationPane';
import { PlotPane } from '@/components/PlotPane';
import { ScrollArea } from '@/components/ui/scroll-area';

export function CircuitLab() {
  const {
    circuitId, template, params, options, output, lastChanged,
    switchCircuit, updateParam, toggleOption,
  } = useCircuitSolver();

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <div className="h-10 flex items-center justify-between px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-primary font-mono font-bold text-sm tracking-wide">RED SKY</span>
          <span className="text-muted-foreground text-xs font-mono">CIRCUIT LAB</span>
          <CircuitSelector circuitId={circuitId} onChange={switchCircuit} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground uppercase">
            {template.category}
          </span>
        </div>
      </div>

      {/* 3-Pane Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane — Controls */}
        <div className="w-[25%] min-w-[280px] border-r border-border flex flex-col overflow-hidden">
          <div className="p-3 border-b border-border">
            <h2 className="text-xs font-mono font-bold text-primary uppercase tracking-widest mb-1">
              {template.name}
            </h2>
            <p className="text-[10px] font-prose text-muted-foreground">{template.description}</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3">
              <ControlPanel
                components={template.components}
                params={params}
                options={options}
                lastChanged={lastChanged}
                onParamChange={updateParam}
                onToggle={toggleOption}
              />
            </div>
          </ScrollArea>

          <div className="p-3 border-t border-border">
            <ResultsSummary
              dcBias={output.dc_bias}
              smallSignal={output.small_signal}
              showDC={template.analysis.dc_bias}
              showAC={template.analysis.small_signal}
            />
          </div>
        </div>

        {/* Center Pane — Derivations */}
        <div className="w-[40%] border-r border-border overflow-hidden">
          <ScrollArea className="h-full">
            <DerivationPane steps={output.derivation} lastChanged={lastChanged} />
          </ScrollArea>
        </div>

        {/* Right Pane — Charts */}
        <div className="w-[35%] overflow-hidden">
          <PlotPane
            frequencyResponse={output.frequency_response}
            icVceCurves={output.ic_vce_curves}
            transient={output.transient}
            xyPlots={output.xy_plots}
            operatingPoint={output.operating_point}
            showIcVce={template.analysis.dc_bias}
            showCustomPlots={template.analysis.custom_plots}
          />
        </div>
      </div>
    </div>
  );
}
