/**
 * CircuitLab — Calibrated instrument workspace layout with Workbench, Studio, and Tabs modes.
 */
import * as React from 'react';
import { useCircuitSolver } from '@/hooks/useCircuitSolver';
import { CircuitSelector } from '@/components/CircuitSelector';
import { ControlPanel } from '@/components/ControlPanel';
import { ResultsSummary } from '@/components/ResultsSummary';
import { DerivationPane } from '@/components/DerivationPane';
import { PlotPane } from '@/components/PlotPane';
import { ConfigExplanation } from '@/components/ConfigExplanation';
import { MeasurementRibbon } from '@/components/MeasurementRibbon';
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
  Layers,
  Columns,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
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
    <div className="h-full flex flex-col overflow-hidden bg-card/30 relative">
      {/* Circuit Title & Parameters Header */}
      <div className="px-4 py-3 border-b border-border/60 shrink-0 bg-background/50">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <h2 className="text-xs font-medium text-foreground tracking-tight">
            {template.name}
          </h2>
        </div>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">
          {template.description}
        </p>
      </div>

      <div className="px-4 py-2 bg-secondary/30 border-b border-border/40 shrink-0 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-primary" />
          Component parameters
        </span>
        <span className="text-[11px] font-mono text-muted-foreground/70">
          {template.components.length} components
        </span>
      </div>

      {/* Controls */}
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
  hideCircuit,
}: any) {
  const [schematicCollapsed, setSchematicCollapsed] = React.useState(false);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      {!hideCircuit && (
        <div className="border-b border-border/60 shrink-0 flex flex-col">
          <div className="px-3 py-1.5 bg-secondary/30 flex items-center justify-between">
            <span className="text-xs font-medium text-foreground tracking-tight flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-primary" />
              Circuit schematic diagram
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-muted-foreground font-mono mr-2 hidden sm:inline">
                Interactive probe
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => setSchematicCollapsed((v) => !v)}
                title={schematicCollapsed ? 'Expand diagram' : 'Collapse diagram'}
              >
                {schematicCollapsed ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>

          {!schematicCollapsed && (
            <div className="h-[250px] w-full bg-card/20 relative overflow-hidden">
              <InteractiveSchematic
                circuitId={template.circuit_id}
                params={params}
                activeComponent={activeComponent}
              />
            </div>
          )}
        </div>
      )}

      {/* Derivation Pane in independent scroll container */}
      <ScrollArea className="flex-1">
        <DerivationPane
          steps={output.derivation}
          lastChanged={lastChanged}
          setActiveComponent={setActiveComponent}
          circuitId={hideCircuit ? template.circuit_id : undefined}
          params={params}
        />
      </ScrollArea>
    </div>
  );
}

function RightPane({
  output,
  template,
  params,
  activeComponent,
  hideHeader,
  showDiagram,
}: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      {!hideHeader && (
        <div className="px-3 py-1.5 bg-secondary/30 border-b border-border/40 shrink-0 flex items-center justify-between z-10">
          <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <LineChart className="w-3.5 h-3.5 text-primary" />
            Waveforms & characteristic curves
          </span>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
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
  );
}

export function CircuitLab({ defaultCircuitId }: { defaultCircuitId?: string }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const [leftPanelExpanded, setLeftPanelExpanded] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<'workbench' | 'studio' | 'tabs'>('workbench');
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
        description: 'Current component parameter state URL is in your clipboard.',
      });
    });
  };

  // Dedicated Tabbed Pane used on mobile OR desktop when viewMode === 'tabs'
  const renderTabbedContent = (showParametersTab: boolean) => (
    <div className="w-full h-full flex flex-col relative bg-background">
      <Tabs defaultValue={showParametersTab ? 'parameters' : 'diagram'} className="w-full h-full flex flex-col">
        <div className="w-full overflow-x-auto border-b border-border/60 bg-secondary/30 shrink-0 hide-scrollbar">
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
              Diagram
            </TabsTrigger>
            <TabsTrigger
              value="derivation"
              className="rounded-none text-xs data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2 shrink-0 font-normal flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Derivation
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
              Results summary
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
            <div className="h-full w-full p-3 sm:p-4 flex flex-col bg-background">
              <div className="rounded-lg flex-1 border border-border/60 overflow-hidden bg-card/30">
                <InteractiveSchematic
                  circuitId={template.circuit_id}
                  params={params}
                  activeComponent={activeComponent}
                />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="derivation" className="m-0 h-full absolute inset-0">
            <CenterPane
              output={output}
              params={params}
              lastChanged={lastChanged}
              template={template}
              activeComponent={activeComponent}
              setActiveComponent={setActiveComponent}
              hideCircuit
            />
          </TabsContent>
          <TabsContent value="graphs" className="m-0 h-full absolute inset-0">
            <RightPane output={output} template={template} hideHeader />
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
      {/* Top Header Bar */}
      <header className="h-11 flex items-center justify-between px-3 border-b border-border/60 shrink-0 bg-card/40 z-20">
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

          <div className="h-4 w-px bg-border/60 hidden sm:block" />

          <div className="w-[180px] sm:w-[220px] md:w-[260px]">
            <CircuitSelector circuitId={circuitId} onChange={handleSwitchCircuit} />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {!isMobile && (
            <div className="flex items-center bg-secondary/50 p-0.5 rounded border border-border/60">
              <Button
                variant={viewMode === 'workbench' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-6 px-2 text-xs font-normal gap-1"
                onClick={() => setViewMode('workbench')}
                title="3-pane instrument workbench"
              >
                <Columns className="w-3 h-3 text-muted-foreground" />
                <span className="hidden md:inline">Workbench</span>
              </Button>
              <Button
                variant={viewMode === 'studio' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-6 px-2 text-xs font-normal gap-1"
                onClick={() => setViewMode('studio')}
                title="2x2 studio canvas layout"
              >
                <LayoutGrid className="w-3 h-3 text-muted-foreground" />
                <span className="hidden md:inline">Studio</span>
              </Button>
              <Button
                variant={viewMode === 'tabs' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-6 px-2 text-xs font-normal gap-1"
                onClick={() => setViewMode('tabs')}
                title="Tabbed focus layout"
              >
                <Layers className="w-3 h-3 text-muted-foreground" />
                <span className="hidden md:inline">Tabs</span>
              </Button>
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

          <span className="text-[11px] font-mono text-muted-foreground/75 px-2 py-0.5 rounded bg-secondary/40 border border-border/40 hidden lg:inline">
            {template.category.replace(/_/g, ' ')}
          </span>
        </div>
      </header>

      {/* Persistent Live Measurement Ribbon */}
      <MeasurementRibbon
        dcBias={output.dc_bias}
        smallSignal={output.small_signal}
        circuitName={template.name}
      />

      {/* Main Workspace Body */}
      <div className="flex flex-1 overflow-hidden">
        {isMobile ? (
          renderTabbedContent(true)
        ) : (
          <ResizablePanelGroup direction="horizontal">
            {leftPanelExpanded && (
              <>
                <ResizablePanel
                  defaultSize={24}
                  minSize={18}
                  maxSize={32}
                  className="border-r border-border/60 min-w-[280px] max-w-[400px]"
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

            {/* Right Work Area: Configured by ViewMode */}
            <ResizablePanel defaultSize={leftPanelExpanded ? 76 : 100} minSize={50}>
              {viewMode === 'workbench' && (
                <ResizablePanelGroup direction="horizontal">
                  {/* Center: Schematic (top) + Derivations (bottom) */}
                  <ResizablePanel defaultSize={50} minSize={32}>
                    <CenterPane
                      output={output}
                      params={params}
                      lastChanged={lastChanged}
                      template={template}
                      activeComponent={activeComponent}
                      setActiveComponent={setActiveComponent}
                      hideCircuit={false}
                    />
                  </ResizablePanel>

                  <ResizableHandle withHandle />

                  {/* Right: Waveforms & Results */}
                  <ResizablePanel defaultSize={50} minSize={32}>
                    <div className="h-full flex flex-col overflow-hidden bg-background">
                      <Tabs defaultValue="graphs" className="w-full h-full flex flex-col">
                        <div className="px-3 border-b border-border/60 bg-secondary/20 shrink-0 flex items-center justify-between h-9">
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
                              Results summary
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
                            <RightPane output={output} template={template} hideHeader />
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
              )}

              {viewMode === 'studio' && (
                /* Studio 2x2 Canvas: Top = Schematic (left) + Waveforms (right); Bottom = Derivations (left) + Results (right) */
                <ResizablePanelGroup direction="vertical">
                  <ResizablePanel defaultSize={52} minSize={30}>
                    <ResizablePanelGroup direction="horizontal">
                      <ResizablePanel defaultSize={50} minSize={30} className="border-r border-border/60">
                        <div className="h-full flex flex-col bg-background">
                          <div className="px-3 py-1.5 bg-secondary/30 border-b border-border/60 flex items-center justify-between">
                            <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                              <Cpu className="w-3.5 h-3.5 text-primary" />
                              Schematic diagram
                            </span>
                          </div>
                          <div className="flex-1 overflow-hidden bg-card/20">
                            <InteractiveSchematic
                              circuitId={template.circuit_id}
                              params={params}
                              activeComponent={activeComponent}
                            />
                          </div>
                        </div>
                      </ResizablePanel>
                      <ResizableHandle withHandle />
                      <ResizablePanel defaultSize={50} minSize={30}>
                        <RightPane output={output} template={template} hideHeader />
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  </ResizablePanel>

                  <ResizableHandle withHandle />

                  <ResizablePanel defaultSize={48} minSize={25}>
                    <ResizablePanelGroup direction="horizontal">
                      <ResizablePanel defaultSize={50} minSize={30} className="border-r border-border/60">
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
                      <ResizableHandle withHandle />
                      <ResizablePanel defaultSize={50} minSize={30}>
                        <ScrollArea className="h-full p-4 sm:p-6">
                          <ResultsSummary
                            dcBias={output.dc_bias}
                            smallSignal={output.small_signal}
                            showDC={template.analysis.dc_bias}
                            showAC={template.analysis.small_signal}
                          />
                        </ScrollArea>
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  </ResizablePanel>
                </ResizablePanelGroup>
              )}

              {viewMode === 'tabs' && renderTabbedContent(false)}
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
