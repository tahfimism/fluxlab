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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronUp, ChevronDown } from 'lucide-react';

function LeftPane({ template, params, options, lastChanged, updateParam, toggleOption, output, infoExpanded, setInfoExpanded }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background relative">
      <div className="p-3 border-b border-border shrink-0 bg-background z-10 flex justify-between items-center">
        <div>
          <h2 className="text-xs font-mono font-bold text-primary uppercase tracking-widest mb-1">
            {template.name}
          </h2>
          <p className="text-[10px] font-prose text-muted-foreground">{template.description}</p>
        </div>
      </div>

      <div className="px-3 py-2 bg-muted/30 border-b border-border shrink-0">
        <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
          Parameters
        </span>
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

      <Collapsible
        open={infoExpanded}
        onOpenChange={setInfoExpanded}
        className="border-t border-border bg-background shadow-[0_-4px_10px_-4px_rgba(0,0,0,0.5)] relative z-20 shrink-0"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full flex justify-between items-center rounded-none px-3 py-2 h-auto hover:bg-muted/50 focus-visible:ring-inset"
          >
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
              Results Info
            </span>
            {infoExpanded ? <ChevronDown className="w-3 h-3 text-muted-foreground" /> : <ChevronUp className="w-3 h-3 text-muted-foreground" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-3 pt-0 max-h-[40vh] overflow-y-auto">
          <ResultsSummary
            dcBias={output.dc_bias}
            smallSignal={output.small_signal}
            showDC={template.analysis.dc_bias}
            showAC={template.analysis.small_signal}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function CenterPane({ output, lastChanged }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <div className="h-1/3 min-h-[200px] border-b border-border p-4 flex flex-col shrink-0">
        <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-2">
          Circuit Diagram
        </span>
        <div className="flex-1 border border-dashed border-border/50 rounded flex items-center justify-center bg-muted/10">
          <p className="text-xs text-muted-foreground font-mono">Schematic Visualization Placeholder</p>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <DerivationPane steps={output.derivation} lastChanged={lastChanged} />
      </ScrollArea>
    </div>
  );
}

function RightPane({ output, template }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <div className="px-3 py-2 bg-muted/30 border-b border-border shrink-0">
        <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
          Graphs
        </span>
      </div>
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
  const leftPanelRef = useRef<ImperativePanelHandle>(null);
  const rightPanelRef = useRef<ImperativePanelHandle>(null);

  const [leftPanelExpanded, setLeftPanelExpanded] = useState(true);
  const [rightPanelExpanded, setRightPanelExpanded] = useState(true);
  const [infoExpanded, setInfoExpanded] = useState(false);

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
  } = useCircuitSolver(defaultCircuitId);

  const handleSwitchCircuit = (id: string) => {
    switchCircuit(id);
    navigate(`/circuit/${id}`);
  };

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
          <Link to="/" className="text-primary font-mono font-bold text-xs md:text-sm tracking-wide hidden sm:inline hover:underline flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> FLUXLAB
          </Link>
          <div className="w-[180px] sm:w-[200px] md:w-auto">
            <CircuitSelector circuitId={circuitId} onChange={handleSwitchCircuit} />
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
                  <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} />
                </TabsContent>
                <TabsContent value="derivations" className="m-0 h-full absolute inset-0">
                  <CenterPane output={output} lastChanged={lastChanged} />
                </TabsContent>
                <TabsContent value="plots" className="m-0 h-full absolute inset-0">
                  <RightPane output={output} template={template} />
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
              <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} />
            </ResizablePanel>

            {leftPanelExpanded && <ResizableHandle withHandle />}

            {/* Center Pane — Derivations */}
            <ResizablePanel defaultSize={40} minSize={20}>
              <CenterPane output={output} lastChanged={lastChanged} />
            </ResizablePanel>

            {rightPanelExpanded && <ResizableHandle withHandle />}

            {/* Right Pane — Charts */}
            <ResizablePanel
              ref={rightPanelRef}
              defaultSize={35}
              minSize={25}
              maxSize={50}
              collapsible={true}
              collapsedSize={0}
              onCollapse={() => setRightPanelExpanded(false)}
              onExpand={() => setRightPanelExpanded(true)}
              className={`border-l border-border transition-all duration-300 ease-in-out ${rightPanelExpanded ? 'min-w-[280px]' : 'min-w-0'}`}
            >
              <RightPane output={output} template={template} />
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
