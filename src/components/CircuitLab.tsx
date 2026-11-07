/**
 * CircuitLab — Calibrated, quiet electronic laboratory workspace.
 * Minimal chrome, generous breathing room, zero redundant ribbons or nested headers.
 */
import * as React from 'react';
import { useCircuitSolver } from '@/hooks/useCircuitSolver';
import { CircuitSelector } from '@/components/CircuitSelector';
import { ControlPanel } from '@/components/ControlPanel';
import { ResultsSummary } from '@/components/ResultsSummary';
import { DerivationPane } from '@/components/DerivationPane';
import { PlotPane } from '@/components/PlotPane';
import { ConfigExplanation } from '@/components/ConfigExplanation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Share2,
  Cpu,
  Sliders,
  LineChart,
  BookOpen,
  FileSpreadsheet,
  Columns,
  Layers,
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link, useNavigate } from 'react-router-dom';
import { InteractiveSchematic } from './InteractiveSchematic';
import { SweepAnalysisModal } from './SweepAnalysisModal';
import { useToast } from '@/hooks/use-toast';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './ui/resizable';

function LeftPane({
  template,
  params,
  options,
  lastChanged,
  updateParam,
  toggleOption,
  useESeries,
  setUseESeries,
}: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-card/20">
      {/* Calm, Single Header */}
      <div className="px-4 py-3 border-b border-border/50 shrink-0 bg-background/50 flex items-center justify-between">
        <div className="min-w-0 pr-2">
          <h2 className="text-xs font-medium text-foreground tracking-tight truncate">
            {template.name}
          </h2>
          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
            {template.components.length} components · {template.category.replace(/_/g, ' ')}
          </p>
        </div>
      </div>

      {/* Component Parameters List */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          <ControlPanel
            components={template.components}
            params={params}
            options={options}
            lastChanged={lastChanged}
            insights={template.insights}
            onParamChange={updateParam}
            onToggle={toggleOption}
            useESeries={useESeries}
            onESeriesToggle={setUseESeries}
          />
        </div>
      </ScrollArea>
    </div>
  );
}

function CenterPane({
  output,
  params,
  lastChanged,
  template,
  activeComponent,
  setActiveComponent,
}: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ResizablePanelGroup direction="vertical">
        {/* Top: Interactive Schematic */}
        <ResizablePanel defaultSize={45} minSize={25} className="relative">
          <InteractiveSchematic
            circuitId={template.circuit_id}
            params={params}
            activeComponent={activeComponent}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Bottom: Step-by-Step Derivations */}
        <ResizablePanel defaultSize={55} minSize={25}>
          <ScrollArea className="h-full">
            <DerivationPane
              steps={output.derivation}
              lastChanged={lastChanged}
              setActiveComponent={setActiveComponent}
              circuitId={template.circuit_id}
              params={params}
            />
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

export function CircuitLab({ defaultCircuitId }: { defaultCircuitId?: string }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const [leftPanelExpanded, setLeftPanelExpanded] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<'workbench' | 'focus'>('workbench');
  const [activeComponent, setActiveComponent] = React.useState<string | null>(null);

  const {
    circuitId,
    template,
    params,
    options,
    output,
    lastChanged,
    runMonteCarlo,
    switchCircuit,
    updateParam,
    toggleOption,
    runSweep,
    useESeries,
    setUseESeries,
  } = useCircuitSolver(defaultCircuitId);

  const handleSwitchCircuit = (id: string) => {
    switchCircuit(id);
    navigate(`/circuit/${id}`);
  };

  const { toast } = useToast();

  const handleShare = () => {
    const stateObj = { circuitId, params, options };
    const base64 = btoa(JSON.stringify(stateObj));
    const url = new URL(window.location.href);
    url.searchParams.set('state', base64);
    navigator.clipboard.writeText(url.toString()).then(() => {
      toast({
        title: 'Simulation link copied',
        description: 'Parameter configuration copied to clipboard.',
      });
    });
  };

  // Dedicated Tabbed Pane used on mobile OR desktop in focus mode
  const renderFocusContent = (showParametersTab: boolean) => (
    <div className="w-full h-full flex flex-col relative bg-background">
      <Tabs defaultValue={showParametersTab ? 'parameters' : 'diagram'} className="w-full h-full flex flex-col">
        <div className="w-full overflow-x-auto border-b border-border/50 bg-secondary/20 shrink-0 hide-scrollbar">
          <TabsList className="w-max min-w-full justify-start rounded-none p-0 h-9 bg-transparent">
            {showParametersTab && (
              <TabsTrigger
                value="parameters"
                className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                Parameters
              </TabsTrigger>
            )}
            <TabsTrigger
              value="diagram"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5" />
              Schematic
            </TabsTrigger>
            <TabsTrigger
              value="derivation"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Equations
            </TabsTrigger>
            <TabsTrigger
              value="graphs"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
            >
              <LineChart className="w-3.5 h-3.5" />
              Waveforms
            </TabsTrigger>
            <TabsTrigger
              value="results"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Results
            </TabsTrigger>
            <TabsTrigger
              value="guide"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal"
            >
              Guide
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-hidden relative">
          {showParametersTab && (
            <TabsContent value="parameters" className="m-0 h-full absolute inset-0">
              <LeftPane
                template={template}
                params={params}
                options={options}
                lastChanged={lastChanged}
                updateParam={updateParam}
                toggleOption={toggleOption}
                useESeries={useESeries}
                setUseESeries={setUseESeries}
              />
            </TabsContent>
          )}
          <TabsContent value="diagram" className="m-0 h-full absolute inset-0">
            <InteractiveSchematic
              circuitId={template.circuit_id}
              params={params}
              activeComponent={activeComponent}
            />
          </TabsContent>
          <TabsContent value="derivation" className="m-0 h-full absolute inset-0">
            <ScrollArea className="h-full">
              <DerivationPane
                steps={output.derivation}
                lastChanged={lastChanged}
                setActiveComponent={setActiveComponent}
                circuitId={template.circuit_id}
                params={params}
              />
            </ScrollArea>
          </TabsContent>
          <TabsContent value="graphs" className="m-0 h-full absolute inset-0">
            <PlotPane
              frequencyResponse={output.frequency_response}
              icVceCurves={output.ic_vce_curves}
              transient={output.transient}
              xyPlots={output.xy_plots}
              operatingPoint={output.operating_point}
              showIcVce={template.analysis.dc_bias}
              showCustomPlots={template.analysis.custom_plots}
            />
          </TabsContent>
          <TabsContent value="results" className="m-0 h-full absolute inset-0 p-4 sm:p-6 overflow-y-auto">
            <ResultsSummary
              dcBias={output.dc_bias}
              smallSignal={output.small_signal}
              showDC={template.analysis.dc_bias}
              showAC={template.analysis.small_signal}
            />
          </TabsContent>
          <TabsContent value="guide" className="m-0 h-full absolute inset-0 overflow-y-auto">
            <ConfigExplanation
              sections={template.configExplanation || []}
              circuitName={template.name}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top Header Bar — Quiet & Compact */}
      <header className="h-10 sm:h-11 flex items-center justify-between px-3 border-b border-border/50 shrink-0 bg-card/30 z-20">
        <div className="flex items-center gap-2 sm:gap-3">
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setLeftPanelExpanded((v) => !v)}
              title={leftPanelExpanded ? 'Collapse parameters' : 'Expand parameters'}
            >
              {leftPanelExpanded ? (
                <PanelLeftClose className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              )}
            </Button>
          )}

          <Link
            to="/"
            className="flex items-center gap-1.5 text-foreground hover:text-primary transition-colors"
          >
            <div className="w-5 h-5 rounded bg-primary/10 border border-primary/40 flex items-center justify-center">
              <span className="text-primary font-mono text-[11px] font-bold">FL</span>
            </div>
            <span className="font-medium text-xs tracking-tight hidden sm:inline">
              FluxLab
            </span>
          </Link>

          <div className="h-3.5 w-px bg-border/50 hidden sm:block" />

          <div className="w-[180px] sm:w-[220px] md:w-[260px]">
            <CircuitSelector circuitId={circuitId} onChange={handleSwitchCircuit} />
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {!isMobile && (
            <div className="flex items-center bg-secondary/40 p-0.5 rounded border border-border/50">
              <button
                type="button"
                onClick={() => setViewMode('workbench')}
                className={`text-xs px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                  viewMode === 'workbench'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Columns className="w-3 h-3" />
                <span>Workbench</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`text-xs px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                  viewMode === 'focus'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Focus</span>
              </button>
            </div>
          )}

          <SweepAnalysisModal
            template={template}
            runSweep={runSweep}
            runMonteCarlo={runMonteCarlo}
          />

          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1.5 font-normal"
            onClick={handleShare}
            title="Copy shareable link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Body — Zero Ribbons */}
      <div className="flex flex-1 overflow-hidden">
        {isMobile ? (
          renderFocusContent(true)
        ) : (
          <ResizablePanelGroup direction="horizontal">
            {leftPanelExpanded && (
              <>
                <ResizablePanel
                  defaultSize={22}
                  minSize={18}
                  maxSize={30}
                  className="border-r border-border/50 min-w-[270px] max-w-[380px]"
                >
                  <LeftPane
                    template={template}
                    params={params}
                    options={options}
                    lastChanged={lastChanged}
                    updateParam={updateParam}
                    toggleOption={toggleOption}
                    useESeries={useESeries}
                    setUseESeries={setUseESeries}
                  />
                </ResizablePanel>
                <ResizableHandle withHandle />
              </>
            )}

            {/* Right Work Area */}
            <ResizablePanel defaultSize={leftPanelExpanded ? 78 : 100} minSize={50}>
              {viewMode === 'workbench' ? (
                <ResizablePanelGroup direction="horizontal">
                  {/* Center: Schematic (top) + Derivations (bottom) with Resizable Divider */}
                  <ResizablePanel defaultSize={48} minSize={30}>
                    <CenterPane
                      output={output}
                      params={params}
                      lastChanged={lastChanged}
                      template={template}
                      activeComponent={activeComponent}
                      setActiveComponent={setActiveComponent}
                    />
                  </ResizablePanel>

                  <ResizableHandle withHandle />

                  {/* Right: Waveforms & Results */}
                  <ResizablePanel defaultSize={52} minSize={32}>
                    <div className="h-full flex flex-col overflow-hidden bg-background">
                      <Tabs defaultValue="graphs" className="w-full h-full flex flex-col">
                        <div className="px-3 border-b border-border/50 bg-secondary/15 shrink-0 flex items-center justify-between h-9">
                          <TabsList className="bg-transparent h-7 p-0 gap-1">
                            <TabsTrigger
                              value="graphs"
                              className="h-7 text-xs px-2.5 data-[state=active]:bg-secondary font-normal"
                            >
                              Waveforms
                            </TabsTrigger>
                            <TabsTrigger
                              value="results"
                              className="h-7 text-xs px-2.5 data-[state=active]:bg-secondary font-normal"
                            >
                              Results
                            </TabsTrigger>
                            <TabsTrigger
                              value="guide"
                              className="h-7 text-xs px-2.5 data-[state=active]:bg-secondary font-normal"
                            >
                              Guide
                            </TabsTrigger>
                          </TabsList>
                        </div>

                        <div className="flex-1 overflow-hidden relative">
                          <TabsContent value="graphs" className="m-0 h-full absolute inset-0">
                            <PlotPane
                              frequencyResponse={output.frequency_response}
                              icVceCurves={output.ic_vce_curves}
                              transient={output.transient}
                              xyPlots={output.xy_plots}
                              operatingPoint={output.operating_point}
                              showIcVce={template.analysis.dc_bias}
                              showCustomPlots={template.analysis.custom_plots}
                            />
                          </TabsContent>
                          <TabsContent
                            value="results"
                            className="m-0 h-full absolute inset-0 p-4 sm:p-6 overflow-y-auto"
                          >
                            <ResultsSummary
                              dcBias={output.dc_bias}
                              smallSignal={output.small_signal}
                              showDC={template.analysis.dc_bias}
                              showAC={template.analysis.small_signal}
                            />
                          </TabsContent>
                          <TabsContent
                            value="guide"
                            className="m-0 h-full absolute inset-0 overflow-y-auto"
                          >
                            <ConfigExplanation
                              sections={template.configExplanation || []}
                              circuitName={template.name}
                            />
                          </TabsContent>
                        </div>
                      </Tabs>
                    </div>
                  </ResizablePanel>
                </ResizablePanelGroup>
              ) : (
                renderFocusContent(false)
              )}
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
