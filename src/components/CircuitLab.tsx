/**
 * CircuitLab — Relaxed, elegant electronic laboratory workspace.
 * Generous breathing space, calm typography, and clean tabbed navigation.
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
  Copy,
  Check,
  Sigma,
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link, useNavigate } from 'react-router-dom';
import { InteractiveSchematic } from './InteractiveSchematic';
import { SweepAnalysisModal } from './SweepAnalysisModal';
import { useToast } from '@/hooks/use-toast';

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
    <div className="h-full flex flex-col overflow-hidden bg-card/10">
      {/* Calm Section Header */}
      <div className="px-4 py-3 border-b border-border/40 shrink-0 bg-background/50">
        <h2 className="text-xs sm:text-sm font-medium text-foreground truncate">
          {template.name}
        </h2>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          {template.components.length} components <span className="text-border mx-1">/</span> {template.category.replace(/_/g, ' ')}
        </p>
      </div>

      {/* Component Parameters List */}
      <ScrollArea className="flex-1">
        <div className="p-3 sm:p-4">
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

interface TabNavBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isMobile: boolean;
  activePlotTab: 'all' | 'bode' | 'transient' | 'icvce';
  onPlotTabChange: (tab: 'all' | 'bode' | 'transient' | 'icvce') => void;
  onCopyReport: () => void;
  copiedReport: boolean;
  hasDcBias: boolean;
}

function TabNavBar({
  activeTab,
  onTabChange,
  isMobile,
  activePlotTab,
  onPlotTabChange,
  onCopyReport,
  copiedReport,
  hasDcBias,
}: TabNavBarProps) {
  const tabs = React.useMemo(() => {
    const list = [];
    if (isMobile) {
      list.push({
        id: 'parameters',
        label: 'Parameters',
        icon: Sliders,
      });
    }

    list.push(
      {
        id: 'diagram',
        label: 'Schematic',
        icon: Cpu,
      },
      {
        id: 'derivation',
        label: 'Equations',
        icon: Sigma,
      },
      {
        id: 'graphs',
        label: 'Waveforms',
        icon: LineChart,
      },
      {
        id: 'results',
        label: 'Results',
        icon: FileSpreadsheet,
      },
      {
        id: 'guide',
        label: 'Guide',
        icon: BookOpen,
      }
    );

    return list;
  }, [isMobile]);

  return (
    <nav className="h-12 border-b border-border/50 px-3 sm:px-8 flex items-center justify-between bg-background shrink-0 z-10">
      {/* Calm Tab Links with Responsive Spacing */}
      <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto hide-scrollbar h-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`h-full text-xs sm:text-sm transition-colors relative flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer px-1 focus-visible:outline-none focus-visible:text-foreground ${
                isActive
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground font-normal'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right Side Relaxed Contextual Controls */}
      <div className="hidden sm:flex items-center gap-3 shrink-0">
        {activeTab === 'graphs' && (
          <div className="flex items-center gap-1 bg-secondary/30 p-0.5 rounded border border-border/40">
            <button
              onClick={() => onPlotTabChange('all')}
              className={`text-xs px-2.5 py-1 rounded transition-colors ${
                activePlotTab === 'all'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onPlotTabChange('bode')}
              className={`text-xs px-2.5 py-1 rounded transition-colors ${
                activePlotTab === 'bode'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Bode
            </button>
            <button
              onClick={() => onPlotTabChange('transient')}
              className={`text-xs px-2.5 py-1 rounded transition-colors ${
                activePlotTab === 'transient'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Transient
            </button>
            {hasDcBias && (
              <button
                onClick={() => onPlotTabChange('icvce')}
                className={`text-xs px-2.5 py-1 rounded transition-colors ${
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
            className="h-8 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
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
      </div>
    </nav>
  );
}

export function CircuitLab({ defaultCircuitId }: { defaultCircuitId?: string }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const [leftPanelExpanded, setLeftPanelExpanded] = React.useState(true);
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

  const handleCopyReport = () => {
    const lines = [
      `# FluxLab Circuit Report: ${template.name}`,
      `Topology: ${template.category} | Date: ${new Date().toLocaleDateString()}`,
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
        title: 'Report Copied',
        description: 'Measurements copied to clipboard.',
      });
    });
  };

  // Keyboard shortcut listener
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
      {/* Top Header Bar — Quiet, Relaxed, 48px */}
      <header className="h-12 flex items-center justify-between px-4 sm:px-6 border-b border-border/50 shrink-0 bg-background z-20">
        <div className="flex items-center gap-3">
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setLeftPanelExpanded((v) => !v)}
              title={leftPanelExpanded ? 'Collapse parameters' : 'Expand parameters'}
            >
              {leftPanelExpanded ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </Button>
          )}

          <Link
            to="/"
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <div className="w-5 h-5 rounded bg-primary/10 border border-primary/30 flex items-center justify-center">
              <span className="text-primary font-mono text-[11px] font-bold">FL</span>
            </div>
            <span className="font-medium text-sm tracking-tight hidden sm:inline">
              FluxLab
            </span>
          </Link>

          <div className="h-4 w-px bg-border/50 hidden sm:block" />

          <div className="w-[180px] sm:w-[220px] md:w-[260px]">
            <CircuitSelector circuitId={circuitId} onChange={handleSwitchCircuit} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SweepAnalysisModal
            template={template}
            runSweep={runSweep}
            runMonteCarlo={runMonteCarlo}
          />

          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5 font-normal"
            onClick={handleShare}
            title="Copy shareable link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex flex-1 overflow-hidden w-full">
        {/* Left Parameters Sidebar */}
        {!isMobile && leftPanelExpanded && (
          <div className="w-[300px] lg:w-[340px] h-full border-r border-border/50 shrink-0 overflow-hidden">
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

        {/* Right Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden bg-background">
          {/* Relaxed, Calm Tab Navigation Bar */}
          <TabNavBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isMobile={isMobile}
            activePlotTab={activePlotTab}
            onPlotTabChange={setActivePlotTab}
            onCopyReport={handleCopyReport}
            copiedReport={copiedReport}
            hasDcBias={!!template.analysis?.dc_bias}
          />

          {/* Generous Tab Canvas Area */}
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
                <div className="py-8 sm:py-12 px-6">
                  <DerivationPane
                    steps={output.derivation}
                    lastChanged={lastChanged}
                    setActiveComponent={setActiveComponent}
                    circuitId={template.circuit_id}
                    params={params}
                  />
                </div>
              </ScrollArea>
            )}
            {activeTab === 'graphs' && (
              <div className="h-full w-full overflow-hidden">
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
              </div>
            )}
            {activeTab === 'results' && (
              <div className="h-full overflow-y-auto p-6 sm:p-10 max-w-5xl mx-auto">
                <ResultsSummary
                  dcBias={output.dc_bias}
                  smallSignal={output.small_signal}
                  showDC={template.analysis.dc_bias}
                  showAC={template.analysis.small_signal}
                />
              </div>
            )}
            {activeTab === 'guide' && (
              <div className="h-full overflow-y-auto p-6 sm:p-10 max-w-3xl mx-auto">
                <ConfigExplanation
                  sections={template.configExplanation || []}
                  circuitName={template.name}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
