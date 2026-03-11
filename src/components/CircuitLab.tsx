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
import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, LayoutGrid, Columns3 } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronUp, ChevronDown, Share2 } from 'lucide-react';
import { InteractiveSchematic } from './InteractiveSchematic';
import { SweepAnalysisModal } from './SweepAnalysisModal';
import { useToast } from '@/hooks/use-toast';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './ui/resizable';

function LeftPane({ template, params, options, lastChanged, lastDirection, updateParam, toggleOption, output, infoExpanded, setInfoExpanded, useESeries, setUseESeries }: any) {
  const activeInsight = React.useMemo(() => {
    if (!template.insights || !lastChanged || !lastDirection) return null;
    return template.insights.find((rule: any) => rule.paramId === lastChanged && rule.direction === lastDirection);
  }, [template.insights, lastChanged, lastDirection]);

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

      {/* Concept Insights */}
      {template.insights && template.insights.length > 0 && (
        <div className="border-b border-border bg-muted/10">
          <Collapsible>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-1.5 hover:bg-muted/20 transition-colors">
              <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-secondary animate-pulse" />
                Concept Insights
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-3 pb-3 space-y-2">
              {activeInsight ? (
                <div className="bg-background border border-border rounded-sm p-2 text-xs font-mono text-muted-foreground">
                  <span className="text-secondary font-bold block mb-1">
                    When {lastChanged} {lastDirection}s:
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-[10px] leading-tight">
                    {activeInsight.messages.map((msg: string, i: number) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="text-[10px] font-mono text-muted-foreground/60 italic p-2 border border-border/50 border-dashed rounded-sm">
                  Adjust a parameter to see its effect on circuit behavior.
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}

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
            useESeries={useESeries}
            onESeriesToggle={setUseESeries}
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

function CenterPane({ output, params, lastChanged, template, activeComponent, setActiveComponent }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ScrollArea className="flex-1">
        {/* Schematic — scrolls with derivation */}
        <div className="p-4 border-b border-border">
          <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
            Interactive Circuit Diagram
          </span>
          <div className="rounded-sm flex items-center justify-center bg-[#0A0A0B] h-[240px] border border-border overflow-hidden">
            <InteractiveSchematic circuitId={template.circuit_id} params={params} activeComponent={activeComponent} />
          </div>
        </div>
        {/* Derivation steps */}
        <DerivationPane steps={output.derivation} lastChanged={lastChanged} setActiveComponent={setActiveComponent} />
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
        <h2 className="text-xs font-mono font-bold text-primary uppercase tracking-widest">
          {template.name}
        </h2>
        <p className="text-xs font-prose text-muted-foreground mt-0.5">{template.description}</p>
      </div>
      {template.configExplanation?.length > 0 && (
        <div className="p-3 space-y-4">
          {template.configExplanation.map((section: any, i: number) => (
            <div key={i}>
              <div className="text-xs font-mono font-bold text-primary/80 uppercase tracking-widest mb-1">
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

  const [leftPanelExpanded, setLeftPanelExpanded] = React.useState(true);
  const [rightPanelExpanded, setRightPanelExpanded] = React.useState(true);
  const [infoExpanded, setInfoExpanded] = React.useState(false);
  const [tabMode, setTabMode] = React.useState(false);
  const [activeComponent, setActiveComponent] = React.useState<string | null>(null);

  const {
    circuitId, template, params, options, output, lastChanged, lastDirection, runMonteCarlo,
    switchCircuit, updateParam, toggleOption, runSweep, useESeries, setUseESeries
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
        title: "Link Copied",
        description: "Simulation state URL copied to clipboard.",
      });
    });
  };

  const useTabLayout = isMobile || tabMode;

  const tabContent = (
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
            <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} lastDirection={lastDirection} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} useESeries={useESeries} setUseESeries={setUseESeries} />
          </TabsContent>
          <TabsContent value="derivations" className="m-0 h-full absolute inset-0">
            <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} />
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
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <div className="h-10 flex items-center justify-between px-2 md:px-3 border-b border-border shrink-0 bg-card/30">
        <div className="flex items-center gap-1.5 md:gap-3">
          {!useTabLayout && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setLeftPanelExpanded(v => !v)}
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
          <SweepAnalysisModal template={template} runSweep={runSweep} runMonteCarlo={runMonteCarlo} />
          <div className="h-4 w-px bg-border hidden sm:block mx-1" />
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground gap-1.5"
            onClick={handleShare}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </Button>
          <div className="h-4 w-px bg-border hidden sm:block mx-1" />
          <span className="text-[9px] font-mono text-muted-foreground/60 uppercase hidden md:inline tracking-wider">
            {template.category}
          </span>
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setTabMode(v => !v)}
              title={tabMode ? "Column Layout" : "Tab Layout"}
            >
              {tabMode ? <Columns3 className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
            </Button>
          )}
          {!useTabLayout && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setRightPanelExpanded(v => !v)}
              title={rightPanelExpanded ? "Hide Plots" : "Show Plots"}
            >
              {rightPanelExpanded ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {useTabLayout ? tabContent : (
          <ResizablePanelGroup direction="horizontal">
            {leftPanelExpanded && (
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="border-r border-border">
                <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} lastDirection={lastDirection} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} useESeries={useESeries} setUseESeries={setUseESeries} />
              </ResizablePanel>
            )}

            {leftPanelExpanded && <ResizableHandle withHandle />}

            <ResizablePanel defaultSize={45} minSize={30}>
              <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} />
            </ResizablePanel>

            {rightPanelExpanded && <ResizableHandle withHandle />}

            {rightPanelExpanded && (
              <ResizablePanel defaultSize={35} minSize={20} maxSize={50} className="border-l border-border">
                <RightPane output={output} template={template} />
              </ResizablePanel>
            )}
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
