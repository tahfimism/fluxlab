/**
 * CircuitLab — Precision electronic laboratory workspace.
 * Tabbed layout by default with visually creative instrument channel tab bar,
 * full keyboard shortcuts, and seamless parameter tuning.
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
  Copy,
  Check,
  Sigma,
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
      {/* Calm, Single Section Header */}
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

interface TabMenuBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  template: any;
  output: any;
  isMobile: boolean;
  activeComponent: string | null;
  activePlotTab: 'all' | 'bode' | 'transient' | 'icvce';
  onPlotTabChange: (tab: 'all' | 'bode' | 'transient' | 'icvce') => void;
  onCopyReport: () => void;
  copiedReport: boolean;
}

function TabMenuBar({
  activeTab,
  onTabChange,
  template,
  output,
  isMobile,
  activeComponent,
  activePlotTab,
  onPlotTabChange,
  onCopyReport,
  copiedReport,
}: TabMenuBarProps) {
  const tabs = React.useMemo(() => {
    const list = [];
    if (isMobile) {
      list.push({
        id: 'parameters',
        label: 'Parameters',
        icon: Sliders,
        keyNumber: '0',
        badge: 'Tune',
      });
    }

    const vceVal = output.dc_bias?.Vce?.value;
    const vceStr = vceVal !== undefined && !isNaN(vceVal) ? `${vceVal.toFixed(1)}V` : 'DC';

    list.push(
      {
        id: 'diagram',
        label: 'Schematic',
        icon: Cpu,
        keyNumber: '1',
        badge: `${template.components?.length || 0} parts`,
      },
      {
        id: 'derivation',
        label: 'Equations',
        icon: Sigma,
        keyNumber: '2',
        badge: `${output.derivation?.length || 0} steps`,
      },
      {
        id: 'graphs',
        label: 'Waveforms',
        icon: LineChart,
        keyNumber: '3',
        badge: 'Live AC',
      },
      {
        id: 'results',
        label: 'Results',
        icon: FileSpreadsheet,
        keyNumber: '4',
        badge: vceStr,
      },
      {
        id: 'guide',
        label: 'Guide',
        icon: BookOpen,
        keyNumber: '5',
        badge: 'Theory',
      }
    );

    return list;
  }, [isMobile, template, output]);

  return (
    <div className="h-11 border-b border-border/60 bg-card/35 backdrop-blur-md px-3 flex items-center justify-between gap-3 shrink-0 z-10">
      {/* Creative Channel Selector Rail */}
      <div className="flex items-center gap-1 bg-secondary/35 p-1 rounded-lg border border-border/40 overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`text-xs px-2.5 py-1 rounded-md transition-all duration-150 ease-out whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-background text-foreground shadow-xs border border-border/80 font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40 font-normal border border-transparent'
              }`}
            >
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] mr-0.5 shrink-0" />
              )}
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-normal ${
                isActive ? 'bg-secondary/70 text-foreground' : 'bg-secondary/40 text-muted-foreground/75'
              }`}>
                {tab.badge}
              </span>
              {!isMobile && (
                <kbd className="hidden lg:inline-flex text-[9px] font-mono px-1 py-0.2 rounded bg-secondary/80 text-muted-foreground/80 border border-border/40">
                  {tab.keyNumber}
                </kbd>
              )}
            </button>
          );
        })}
      </div>

      {/* Right Side Contextual HUD */}
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        {activeTab === 'diagram' && (
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="hidden md:inline">Interactive schematic probe</span>
            {activeComponent && (
              <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 text-[10px]">
                Probe: {activeComponent}
              </span>
            )}
          </div>
        )}

        {activeTab === 'derivation' && (
          <span className="text-[11px] font-mono text-muted-foreground hidden md:inline">
            Analytical symbolic derivations
          </span>
        )}

        {activeTab === 'graphs' && (
          <div className="flex items-center gap-1 bg-secondary/40 p-0.5 rounded border border-border/40">
            <button
              onClick={() => onPlotTabChange('all')}
              className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                activePlotTab === 'all'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All plots
            </button>
            <button
              onClick={() => onPlotTabChange('bode')}
              className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                activePlotTab === 'bode'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Bode
            </button>
            <button
              onClick={() => onPlotTabChange('transient')}
              className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                activePlotTab === 'transient'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Transient
            </button>
            {template.analysis?.dc_bias && (
              <button
                onClick={() => onPlotTabChange('icvce')}
                className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                  activePlotTab === 'icvce'
                    ? 'bg-background text-foreground font-medium shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                I-V curve
              </button>
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs font-mono gap-1.5 text-muted-foreground hover:text-foreground"
            onClick={onCopyReport}
            title="Copy test report to clipboard"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-primary" />
                <span className="text-primary">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Report</span>
              </>
            )}
          </Button>
        )}

        {activeTab === 'guide' && (
          <span className="text-[11px] font-mono text-muted-foreground/80 px-2 py-0.5 rounded bg-secondary/50">
            {template.category.replace(/_/g, ' ')}
          </span>
        )}
      </div>
    </div>
  );
}

export function CircuitLab({ defaultCircuitId }: { defaultCircuitId?: string }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const [leftPanelExpanded, setLeftPanelExpanded] = React.useState(true);
  // Default to 'tabs' layout mode per user request!
  const [viewMode, setViewMode] = React.useState<'tabs' | 'workbench'>('tabs');
  const [activeTab, setActiveTab] = React.useState<string>('diagram');
  const [activePlotTab, setActivePlotTab] = React.useState<'all' | 'bode' | 'transient' | 'icvce'>('all');
  const [activeComponent, setActiveComponent] = React.useState<string | null>(null);
  const [copiedReport, setCopiedReport] = React.useState(false);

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

  // Copy structured lab report for results tab
  const handleCopyReport = () => {
    const lines = [
      `# FluxLab Circuit Report: ${template.name}`,
      `Topology: ${template.category} | Timestamp: ${new Date().toISOString()}`,
      '',
      '## DC Operating Point',
    ];

    if (output.dc_bias) {
      for (const [k, v] of Object.entries(output.dc_bias)) {
        if (v !== undefined) {
          lines.push(`- ${k}: ${typeof v === 'number' ? v.toPrecision(4) : JSON.stringify(v)}`);
        }
      }
    }

    lines.push('', '## Small-Signal AC Performance');
    if (output.small_signal) {
      for (const [k, v] of Object.entries(output.small_signal)) {
        if (v !== undefined) {
          lines.push(`- ${k}: ${typeof v === 'number' ? v.toPrecision(4) : JSON.stringify(v)}`);
        }
      }
    }

    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
      toast({
        title: 'Lab Report Copied',
        description: 'Structured measurements copied to clipboard.',
      });
    });
  };

  // Keyboard shortcut listener: 1..5 for tabs, [ or ] for parameter sidebar
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.isContentEditable)
      ) {
        return;
      }

      if (e.key === '1') {
        setActiveTab('diagram');
      } else if (e.key === '2') {
        setActiveTab('derivation');
      } else if (e.key === '3') {
        setActiveTab('graphs');
      } else if (e.key === '4') {
        setActiveTab('results');
      } else if (e.key === '5') {
        setActiveTab('guide');
      } else if (e.key === '[' || e.key === ']') {
        setLeftPanelExpanded((v) => !v);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
              title={leftPanelExpanded ? 'Collapse parameters ([)' : 'Expand parameters ([)'}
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
                onClick={() => setViewMode('tabs')}
                className={`text-xs px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                  viewMode === 'tabs'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Tabbed focus workspace (Default)"
              >
                <Layers className="w-3 h-3" />
                <span>Tabs</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('workbench')}
                className={`text-xs px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                  viewMode === 'workbench'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="3-Pane resizable workbench"
              >
                <Columns className="w-3 h-3" />
                <span>Workbench</span>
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

      {/* Main Workspace Body */}
      <div className="flex flex-1 overflow-hidden">
        {viewMode === 'tabs' ? (
          /* Default Tabbed Layout: Left parameter sidebar + Top creative tab menu bar + Full canvas tab content */
          <div className="flex flex-1 overflow-hidden w-full">
            {!isMobile && leftPanelExpanded && (
              <div className="w-[280px] lg:w-[320px] h-full border-r border-border/50 shrink-0 overflow-hidden">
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
              </div>
            )}

            <div className="flex-1 flex flex-col overflow-hidden bg-background">
              {/* Visually Creative Tab Menu Bar */}
              <TabMenuBar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                template={template}
                output={output}
                isMobile={isMobile}
                activeComponent={activeComponent}
                activePlotTab={activePlotTab}
                onPlotTabChange={setActivePlotTab}
                onCopyReport={handleCopyReport}
                copiedReport={copiedReport}
              />

              {/* Tab Contents */}
              <div className="flex-1 overflow-hidden relative">
                {isMobile && activeTab === 'parameters' && (
                  <div className="h-full w-full">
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
                  </div>
                )}
                {activeTab === 'diagram' && (
                  <div className="h-full w-full relative">
                    <InteractiveSchematic
                      circuitId={template.circuit_id}
                      params={params}
                      activeComponent={activeComponent}
                    />
                  </div>
                )}
                {activeTab === 'derivation' && (
                  <ScrollArea className="h-full">
                    <DerivationPane
                      steps={output.derivation}
                      lastChanged={lastChanged}
                      setActiveComponent={setActiveComponent}
                      circuitId={template.circuit_id}
                      params={params}
                    />
                  </ScrollArea>
                )}
                {activeTab === 'graphs' && (
                  <PlotPane
                    frequencyResponse={output.frequency_response}
                    icVceCurves={output.ic_vce_curves}
                    transient={output.transient}
                    xyPlots={output.xy_plots}
                    operatingPoint={output.operating_point}
                    showIcVce={template.analysis.dc_bias}
                    showCustomPlots={template.analysis.custom_plots}
                    activePlotTab={activePlotTab}
                    onActivePlotTabChange={setActivePlotTab}
                    hideFilterBar={true}
                  />
                )}
                {activeTab === 'results' && (
                  <div className="h-full overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <ResultsSummary
                      dcBias={output.dc_bias}
                      smallSignal={output.small_signal}
                      showDC={template.analysis.dc_bias}
                      showAC={template.analysis.small_signal}
                    />
                  </div>
                )}
                {activeTab === 'guide' && (
                  <div className="h-full overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <ConfigExplanation
                      sections={template.configExplanation || []}
                      circuitName={template.name}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Alternative 3-Pane Workbench Mode (Available via Mode Switcher) */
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

            <ResizablePanel defaultSize={leftPanelExpanded ? 78 : 100} minSize={50}>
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
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
