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
import { ArrowLeft, ChevronUp, ChevronDown, Share2, Focus, Lightbulb, GraduationCap } from 'lucide-react';
import { InteractiveSchematic } from './InteractiveSchematic';
import { SweepAnalysisModal } from './SweepAnalysisModal';
import { useToast } from '@/hooks/use-toast';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './ui/resizable';
import { Drawer, DrawerContent, DrawerTrigger, DrawerTitle, DrawerHeader } from '@/components/ui/drawer';
import { Settings2 } from 'lucide-react';

function LeftPane({ template, params, options, lastChanged, lastDirection, updateParam, toggleOption, output, infoExpanded, setInfoExpanded, useESeries, setUseESeries }: any) {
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
            insights={template.insights}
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

function CenterPane({ output, params, lastChanged, template, activeComponent, setActiveComponent, hideCircuit, isLearningMode }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ScrollArea className="flex-1">
        {!hideCircuit && (
          <div className="p-4 border-b border-border">
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
              Interactive Circuit Diagram
            </span>
            <div className="rounded-sm flex items-center justify-center bg-[#0A0A0B] h-[240px] border border-border overflow-hidden">
              <InteractiveSchematic circuitId={template.circuit_id} params={params} activeComponent={activeComponent} />
            </div>
          </div>
        )}
        <DerivationPane
          steps={output.derivation}
          lastChanged={lastChanged}
          setActiveComponent={setActiveComponent}
          isLearningMode={isLearningMode}
          circuitId={hideCircuit ? template.circuit_id : undefined}
          params={params}
        />
      </ScrollArea>
    </div>
  );
}

function RightPane({ output, template, hideHeader }: any) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      {!hideHeader && (
        <div className="px-3 py-1.5 bg-muted/20 border-b border-border shrink-0">
          <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
            Graphs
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
  const [isFocusMode, setIsFocusMode] = React.useState(false);
  const [isLearningMode, setIsLearningMode] = React.useState(false);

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
    <div className="w-full h-full flex flex-col relative">
      <div className="h-1/2 min-h-[300px] border-b border-border shrink-0">
        <RightPane output={output} template={template} hideHeader />
      </div>
      <div className="flex-1 overflow-hidden bg-background">
        <Tabs defaultValue="derivation" className="w-full h-full flex flex-col">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-card/30 p-0 h-auto shrink-0">
            <TabsTrigger value="circuit" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
              Diagram
            </TabsTrigger>
            <TabsTrigger value="derivation" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
              Derivation
            </TabsTrigger>
            <TabsTrigger value="results" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
              Results
            </TabsTrigger>
          </TabsList>
          <div className="flex-1 overflow-hidden relative">
            <TabsContent value="circuit" className="m-0 h-full absolute inset-0">
              <div className="h-full w-full flex items-center justify-center p-4 bg-surface">
                <div className="rounded-xl flex items-center justify-center bg-[#0A0A0B] w-full h-full max-h-[600px] border border-border overflow-hidden shadow-sm">
                  <InteractiveSchematic circuitId={template.circuit_id} params={params} activeComponent={activeComponent} />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="derivation" className="m-0 h-full absolute inset-0">
              <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} hideCircuit isLearningMode={isLearningMode} />
            </TabsContent>
            <TabsContent value="results" className="m-0 h-full absolute inset-0 p-4 overflow-y-auto">
               <ResultsSummary
                 dcBias={output.dc_bias}
                 smallSignal={output.small_signal}
                 showDC={template.analysis.dc_bias}
                 showAC={template.analysis.small_signal}
               />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <Drawer snapPoints={[0.1, 0.5, 0.9]} activeSnapPoint={0.5} fadeFromIndex={1}>
        <DrawerTrigger asChild>
          <Button size="icon" className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg z-50 group hover:shadow-xl transition-all">
            <Settings2 className="w-6 h-6 text-primary-foreground" />
            <span className="sr-only">Open Controls</span>
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-full max-h-[90vh]">
          <DrawerHeader className="sr-only">
            <DrawerTitle>Circuit Controls</DrawerTitle>
          </DrawerHeader>
          <div className="h-full overflow-hidden rounded-t-[10px] pb-8">
            <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} lastDirection={lastDirection} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} useESeries={useESeries} setUseESeries={setUseESeries} />
          </div>
        </DrawerContent>
      </Drawer>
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
          <Button
            variant={isLearningMode ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-2 text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground gap-1.5"
            onClick={() => setIsLearningMode(!isLearningMode)}
            title="Toggle Learning Mode"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Learn</span>
          </Button>

          <Button
            variant={isFocusMode ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-2 text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground gap-1.5"
            onClick={() => setIsFocusMode(!isFocusMode)}
            title="Toggle Focus Mode"
          >
            <Focus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Focus</span>
          </Button>

          <div className="h-4 w-px bg-border hidden sm:block mx-1" />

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
          {!isMobile && !isFocusMode && (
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
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {useTabLayout && !isFocusMode ? tabContent : (
          <ResizablePanelGroup direction="horizontal">
            {!isFocusMode && leftPanelExpanded && (
              <ResizablePanel defaultSize={25} minSize={20} maxSize={35} className="border-r border-border min-w-[260px] max-w-[420px]">
                <LeftPane template={template} params={params} options={options} lastChanged={lastChanged} lastDirection={lastDirection} updateParam={updateParam} toggleOption={toggleOption} output={output} infoExpanded={infoExpanded} setInfoExpanded={setInfoExpanded} useESeries={useESeries} setUseESeries={setUseESeries} />
              </ResizablePanel>
            )}

            {!isFocusMode && leftPanelExpanded && <ResizableHandle withHandle />}

            {isFocusMode ? (
               <ResizablePanel defaultSize={100}>
                 <ResizablePanelGroup direction={isMobile ? "vertical" : "horizontal"}>
                   {isMobile ? (
                     <>
                       <ResizablePanel defaultSize={40} minSize={30}>
                         <RightPane output={output} template={template} hideHeader />
                       </ResizablePanel>
                       <ResizableHandle withHandle />
                       <ResizablePanel defaultSize={60} minSize={30}>
                         <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} hideCircuit isLearningMode={isLearningMode} />
                       </ResizablePanel>
                     </>
                   ) : (
                     <>
                       <ResizablePanel defaultSize={60} minSize={30}>
                         <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} hideCircuit isLearningMode={isLearningMode} />
                       </ResizablePanel>
                       <ResizableHandle withHandle />
                       <ResizablePanel defaultSize={40} minSize={30}>
                         <RightPane output={output} template={template} hideHeader />
                       </ResizablePanel>
                     </>
                   )}
                 </ResizablePanelGroup>
               </ResizablePanel>
            ) : (
              <ResizablePanel defaultSize={75} minSize={50}>
                 {/* Main Workspace inside Right Panel to be implemented via Tabs */}
                 <div className="h-full w-full flex flex-col bg-background">
                    <Tabs defaultValue="derivation" className="w-full h-full flex flex-col">
                      <TabsList className="w-full justify-start rounded-none border-b border-border bg-card/30 p-0 h-auto shrink-0">
                        <TabsTrigger value="circuit" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                          Diagram
                        </TabsTrigger>
                        <TabsTrigger value="derivation" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                          Derivation
                        </TabsTrigger>
                        <TabsTrigger value="graphs" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                          Graphs
                        </TabsTrigger>
                        <TabsTrigger value="results" className="rounded-none text-[11px] font-mono data-[state=active]:border-b-2 data-[state=active]:border-primary px-4 py-2">
                          Results
                        </TabsTrigger>
                      </TabsList>
                      <div className="flex-1 overflow-hidden relative">
                        <TabsContent value="circuit" className="m-0 h-full absolute inset-0">
                          <div className="h-full w-full flex items-center justify-center p-4 bg-surface">
                            <div className="rounded-xl flex items-center justify-center bg-[#0A0A0B] w-full h-full max-h-[600px] border border-border overflow-hidden shadow-sm">
                              <InteractiveSchematic circuitId={template.circuit_id} params={params} activeComponent={activeComponent} />
                            </div>
                          </div>
                        </TabsContent>
                        <TabsContent value="derivation" className="m-0 h-full absolute inset-0">
                          <CenterPane output={output} params={params} lastChanged={lastChanged} template={template} activeComponent={activeComponent} setActiveComponent={setActiveComponent} hideCircuit isLearningMode={isLearningMode} />
                        </TabsContent>
                        <TabsContent value="graphs" className="m-0 h-full absolute inset-0">
                          <RightPane output={output} template={template} hideHeader />
                        </TabsContent>
                        <TabsContent value="results" className="m-0 h-full absolute inset-0 p-4 overflow-y-auto">
                           <ResultsSummary
                             dcBias={output.dc_bias}
                             smallSignal={output.small_signal}
                             showDC={template.analysis.dc_bias}
                             showAC={template.analysis.small_signal}
                           />
                        </TabsContent>
                      </div>
                    </Tabs>
                 </div>
              </ResizablePanel>
            )}
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
