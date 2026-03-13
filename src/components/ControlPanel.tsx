import { ComponentDef, InsightRule } from '@/types/circuit';
import * as React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ParameterInput } from '@/components/ParameterInput';
import { AppCard } from '@/components/AppCard';
import { RenderLatexText } from '@/components/RenderLatexText';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';

interface ControlPanelProps {
  components: ComponentDef[];
  params: Record<string, number>;
  options: Record<string, boolean>;
  lastChanged: string | null;
  useESeries: boolean;
  insights?: InsightRule[];
  onParamChange: (id: string, value: number) => void;
  onToggle: (id: string) => void;
  onESeriesToggle: (enabled: boolean) => void;
}

export function ControlPanel({ components, params, options, lastChanged, useESeries, insights, onParamChange, onToggle, onESeriesToggle }: ControlPanelProps) {
  const [insightDialogOpen, setInsightDialogOpen] = React.useState(false);
  const [selectedCompId, setSelectedCompId] = React.useState<string | null>(null);

  const handleLabelClick = (compId: string) => {
    setSelectedCompId(compId);
    setInsightDialogOpen(true);
  };

  const currentInsightIncrease = React.useMemo(() => {
    if (!insights || !selectedCompId) return null;
    return insights.find(r => r.paramId === selectedCompId && r.direction === 'increase');
  }, [insights, selectedCompId]);

  const currentInsightDecrease = React.useMemo(() => {
    if (!insights || !selectedCompId) return null;
    return insights.find(r => r.paramId === selectedCompId && r.direction === 'decrease');
  }, [insights, selectedCompId]);

  const selectedComp = components.find(c => c.id === selectedCompId);

  return (
    <div className="space-y-3">
      <AppCard className="p-2 bg-muted/10 border-border/40">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] font-mono text-foreground cursor-pointer tracking-wide" htmlFor="e-series-toggle">
            Use Standard E-Series Components
          </Label>
          <Switch
            id="e-series-toggle"
            checked={useESeries}
            onCheckedChange={onESeriesToggle}
            className="scale-75 data-[state=checked]:bg-primary"
          />
        </div>
      </AppCard>

      <div className="space-y-1.5">
        {components.map(comp => {
          const isOptional = comp.optional;
          const isEnabled = !isOptional || options[comp.id] !== false;
          const isActive = lastChanged === comp.id;
          const hasInsights = insights && insights.some(r => r.paramId === comp.id);

          return (
            <AppCard
              key={comp.id}
              className={`px-2 py-1.5 transition-colors ${
                isActive ? 'border-primary/50 bg-primary/5 shadow-sm' : 'border-border/40 bg-card hover:border-border'
              } ${!isEnabled ? 'opacity-50 grayscale-[0.5]' : ''}`}
            >
              <div className="flex flex-col gap-1.5 relative">
                {isOptional && (
                  <div className="absolute top-0 right-0 z-10">
                     <Switch
                      checked={options[comp.id] !== false}
                      onCheckedChange={() => onToggle(comp.id)}
                      className="scale-75 data-[state=checked]:bg-primary"
                    />
                  </div>
                )}

                <div className={!isEnabled ? "pointer-events-none" : ""}>
                   <ParameterInput
                      label={comp.label}
                      value={params[comp.id] ?? comp.value}
                      min={comp.min}
                      max={comp.max}
                      step={useESeries && (comp.type === 'resistor' || comp.type === 'capacitor') ? (comp.max - comp.min) / 1000 : comp.step}
                      unit={comp.unit || ''}
                      onChange={(val) => onParamChange(comp.id, val)}
                      infoClick={hasInsights ? () => handleLabelClick(comp.id) : undefined}
                   />
                </div>
              </div>
            </AppCard>
          );
        })}
      </div>

      <Dialog open={insightDialogOpen} onOpenChange={setInsightDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-sans font-bold text-foreground flex items-center gap-2 uppercase tracking-wide">
              <Info className="w-4 h-4 text-primary" />
              Insights: {selectedComp?.label || selectedCompId}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {!currentInsightIncrease && !currentInsightDecrease && (
              <p className="text-sm text-muted-foreground font-sans">
                No specific insights available for this parameter.
              </p>
            )}

            {currentInsightIncrease && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-semibold text-emerald-500 font-sans tracking-wide">
                    When Increasing
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1.5">
                  {currentInsightIncrease.messages.map((msg, i) => (
                    <li key={i} className="text-sm text-muted-foreground font-sans leading-relaxed">
                      <RenderLatexText text={msg} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentInsightDecrease && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingDown className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-semibold text-amber-500 font-sans tracking-wide">
                    When Decreasing
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1.5">
                  {currentInsightDecrease.messages.map((msg, i) => (
                    <li key={i} className="text-sm text-muted-foreground font-sans leading-relaxed">
                      <RenderLatexText text={msg} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
