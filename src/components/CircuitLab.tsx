/**
 * CircuitLab — main 3-pane layout for Red Sky Circuit Lab.
 */
import { useCircuitSolver } from '@/hooks/useCircuitSolver';
import { CircuitSelector } from '@/components/CircuitSelector';
import { ControlPanel } from '@/components/ControlPanel';
import { ResultsSummary } from '@/components/ResultsSummary';
import { DerivationPane } from '@/components/DerivationPane';
import { PlotPane } from '@/components/PlotPane';
import { ConfigExplanation } from '@/components/ConfigExplanation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ImperativePanelHandle } from 'react-resizable-panels';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronUp, ChevronDown } from 'lucide-react';

function LeftPane({ template, params, options, lastChanged, updateParam, toggleOption, output, infoExpanded, setInfoExpanded }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background relative">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-border shrink-0 bg-background z-10">
        <h2 className="text-[11px] font-mono font-bold text-primary uppercase tracking-widest">
          {template.name}
        </h2>
        <p className="text-[10px] font-prose text-muted-foreground mt-0.5 leading-snug">{template.description}</p>
      </div>

      {/* Config Explanation — collapsible */}
      <ConfigExplanation
        sections={template.configExplanation || []}
        circuitName={template.name}
      />

      {/* Parameters header */}
      <div className="px-3 py-1.5 bg-muted/20 border-b border-border shrink-0">
        <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
          Parameters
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
            onParamChange={updateParam}
            onToggle={toggleOption}
          />
        </div>
      </ScrollArea>

      {/* Results drawer */}
      <Collapsible
        open={infoExpanded}
        onOpenChange={setInfoExpanded}
        className="border-t border-border bg-card/50 shadow-[0_-2px_8px_-2px_rgba(0,0,0,0.4)] relative z-20 shrink-0"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full flex justify-between items-center rounded-none px-3 py-2 h-auto hover:bg-muted/50 focus-visible:ring-inset"
          >
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
              Results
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

function CenterPane({ output, lastChanged, template }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ScrollArea className="flex-1">
        {/* Schematic — scrolls with derivation */}
        <div className="p-4 border-b border-border">
          <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
            Circuit Diagram
          </span>
          <div className="border border-dashed border-border/40 rounded-sm flex items-center justify-center bg-muted/5 h-[180px]">
            <p className="text-[11px] text-muted-foreground/60 font-mono">Schematic — {template.name}</p>
          </div>
        </div>
        {/* Derivation steps */}
        <DerivationPane steps={output.derivation} lastChanged={lastChanged} />
      </ScrollArea>
    </div>
  );
}

function RightPane({ output, template }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <div className="px-3 py-1.5 bg-muted/20 border-b border-border shrink-0">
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

function MobileConfigTab({ template }: any) {
  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="px-3 py-2.5 border-b border-border">
        <h2 className="text-[11px] font-mono font-bold text-primary uppercase tracking-widest">
          {template.name}
        </h2>
        <p className="text-[10px] font-prose text-muted-foreground mt-0.5">{template.description}</p>
      </div>
      {template.configExplanation?.length > 0 && (
        <div className="p-3 space-y-4">
          {template.configExplanation.map((section: any, i: number) => (
            <div key={i}>
              <div className="text-[10px] font-mono font-bold text-primary/80 uppercase tracking-widest mb-1">
                {section.title}
              </div>
              <p className="text-[11px] font-prose text-muted-foreground leading-relaxed">
                {section.content}
              </p>
            </div>
          ))}
        </div>
      )}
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
    if (panel) { leftPanelExpanded ? panel.collapse() : panel.expand(); }
  };

  const toggleRightPanel = () => {
    const panel = rightPanelRef.current;
    if (panel) { rightPanelExpanded ? panel.collapse() : panel.expand(); }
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
      <div className="h-10 flex items-center justify-between px-2 md:px-3 border-b border-border shrink-0 bg-card/30">
        <div className="flex items-center gap-1.5 md:gap-3">
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground hidden md:flex"
              onClick={toggleLeftPanel}
              title={leftPanelExpanded ? "Hide Controls" : "Show Controls"}
            >
              {leftPanelExpanded ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
            </Button>
          )}
          <Link to="/" className="text-primary font-mono font-bold text-[11px] tracking-wide hidden sm:inline hover:text-primary/80 transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> FLUXLAB
          </Link>
          <div className="h-4 w-px bg-border hidden sm:block" />
          <div className="w-[180px] sm:w-[220px] md:w-auto">
            <CircuitSelector circuitId={circuitId} onChange={handleSwitchCircuit} />
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono text-muted-foreground/60 uppercase hidden md:inline tracking-wider">
            {template.category}
          </span>
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground hidden md:flex"
              onClick={toggleRightPanel}
              title={rightPanelExpanded ? "Hide Plots" : "Show Plots"}
            >
              {rightPanelExpanded ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {isMobile ? (
          <div className="w-full h-full flex flex-col">
            <Tabs defaultValue="controls" className="w-full h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b border-border bg-card/30 p-0 h-auto shrink-0">
                <TabsTrigger value="controls" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-3 py-2">
                  Controls
                </TabsTrigger>
                <TabsTrigger value="derivations" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-3 py-2">
                  Derivations
                </TabsTrigger>
                <TabsTrigger value="plots" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-3 py-2">
                  Plots
                </TabsTrigger>
                <TabsTrigger value="config" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-3 py-2">
                  Guide
                </TabsTrigger>
              </TabsList>
              <div className="flex-1 overflow-hidden relative">
                <TabsContent value="controls" className="m-0 h-full absolute inset-0">
                  <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} />
                </TabsContent>
                <TabsContent value="derivations" className="m-0 h-full absolute inset-0">
                  <CenterPane output={output} lastChanged={lastChanged} template={template} />
                </TabsContent>
                <TabsContent value="plots" className="m-0 h-full absolute inset-0">
                  <RightPane output={output} template={template} />
                </TabsContent>
                <TabsContent value="config" className="m-0 h-full absolute inset-0">
                  <MobileConfigTab template={template} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        ) : (
          <ResizablePanelGroup direction="horizontal">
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

            <ResizablePanel defaultSize={40} minSize={20}>
              <CenterPane output={output} lastChanged={lastChanged} template={template} />
            </ResizablePanel>

            {rightPanelExpanded && <ResizableHandle withHandle />}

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
