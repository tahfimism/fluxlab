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
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Menu } from 'lucide-react';
import { useState, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ImperativePanelHandle } from 'react-resizable-panels';

export function CircuitLab() {
  const isMobile = useIsMobile();
  const leftPanelRef = useRef<ImperativePanelHandle>(null);
  const rightPanelRef = useRef<ImperativePanelHandle>(null);

  const [leftPanelExpanded, setLeftPanelExpanded] = useState(true);
  const [rightPanelExpanded, setRightPanelExpanded] = useState(true);

  const toggleLeftPanel = () => {
    const panel = leftPanelRef.current;
    if (panel) {
      if (leftPanelExpanded) {
        panel.collapse();
      } else {
        panel.expand();
      }
    }
  };

  const toggleRightPanel = () => {
    const panel = rightPanelRef.current;
    if (panel) {
      if (rightPanelExpanded) {
        panel.collapse();
      } else {
        panel.expand();
      }
    }
  };

  const {
    circuitId, template, params, options, output, lastChanged,
    switchCircuit, updateParam, toggleOption,
  } = useCircuitSolver();

  const LeftPane = () => (
    <div className="h-full flex flex-col overflow-hidden bg-background">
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
  );

  const CenterPane = () => (
    <div className="h-full overflow-hidden bg-background">
      <ScrollArea className="h-full">
        <DerivationPane steps={output.derivation} lastChanged={lastChanged} />
      </ScrollArea>
    </div>
  );

  const RightPane = () => (
    <div className="h-full overflow-hidden bg-background">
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
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <div className="h-12 md:h-10 flex items-center justify-between px-2 md:px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-1 md:gap-3">
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground hidden md:flex"
              onClick={toggleLeftPanel}
              title={leftPanelExpanded ? "Hide Controls" : "Show Controls"}
            >
              {leftPanelExpanded ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </Button>
          )}
          <span className="text-primary font-mono font-bold text-xs md:text-sm tracking-wide hidden sm:inline">RED SKY</span>
          <span className="text-muted-foreground text-[10px] md:text-xs font-mono hidden md:inline">CIRCUIT LAB</span>
          <div className="w-[180px] sm:w-[200px] md:w-auto">
            <CircuitSelector circuitId={circuitId} onChange={switchCircuit} />
          </div>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <span className="text-[10px] font-mono text-muted-foreground uppercase hidden md:inline mr-2">
            {template.category}
          </span>
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground hidden md:flex"
              onClick={toggleRightPanel}
              title={rightPanelExpanded ? "Hide Plots" : "Show Plots"}
            >
              {rightPanelExpanded ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>

      {/* Content Layout */}
      <div className="flex flex-1 overflow-hidden">
        {isMobile ? (
          <div className="w-full h-full flex flex-col">
            <Tabs defaultValue="controls" className="w-full h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b border-border bg-background p-0 h-auto">
                <TabsTrigger value="controls" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                  Controls
                </TabsTrigger>
                <TabsTrigger value="derivations" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                  Derivations
                </TabsTrigger>
                <TabsTrigger value="plots" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                  Plots
                </TabsTrigger>
              </TabsList>
              <div className="flex-1 overflow-hidden relative">
                <TabsContent value="controls" className="m-0 h-full absolute inset-0">
                  <LeftPane />
                </TabsContent>
                <TabsContent value="derivations" className="m-0 h-full absolute inset-0">
                  <CenterPane />
                </TabsContent>
                <TabsContent value="plots" className="m-0 h-full absolute inset-0">
                  <RightPane />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        ) : (
          <ResizablePanelGroup direction="horizontal">
            {/* Left Pane — Controls */}
            <ResizablePanel
              ref={leftPanelRef}
              defaultSize={25}
              minSize={20}
              maxSize={40}
              collapsible={true}
              onCollapse={() => setLeftPanelExpanded(false)}
              onExpand={() => setLeftPanelExpanded(true)}
              className="min-w-[280px] border-r border-border transition-all duration-300 ease-in-out"
            >
              <LeftPane />
            </ResizablePanel>

            {leftPanelExpanded && <ResizableHandle withHandle />}

            {/* Center Pane — Derivations */}
            <ResizablePanel defaultSize={rightPanelExpanded ? (leftPanelExpanded ? 40 : 65) : (leftPanelExpanded ? 75 : 100)} minSize={30}>
              <CenterPane />
            </ResizablePanel>

            {rightPanelExpanded && <ResizableHandle withHandle />}

            {/* Right Pane — Charts */}
            <ResizablePanel
              ref={rightPanelRef}
              defaultSize={35}
              minSize={25}
              maxSize={50}
              collapsible={true}
              onCollapse={() => setRightPanelExpanded(false)}
              onExpand={() => setRightPanelExpanded(true)}
              className="border-l border-border transition-all duration-300 ease-in-out"
            >
              <RightPane />
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
