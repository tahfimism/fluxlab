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
import { TrendingUp, TrendingDown, Sliders } from 'lucide-react';
import { cn } from '@/lib/utils';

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

export function ControlPanel({
  components,
  params,
  options,
  lastChanged,
  useESeries,
  insights,
  onParamChange,
  onToggle,
  onESeriesToggle,
}: ControlPanelProps) {
  const [insightDialogOpen, setInsightDialogOpen] = React.useState(false);
  const [selectedCompId, setSelectedCompId] = React.useState<string | null>(null);

  const handleLabelClick = (compId: string) => {
    setSelectedCompId(compId);
    setInsightDialogOpen(true);
  };

  const currentInsightIncrease = React.useMemo(() => {
    if (!insights || !selectedCompId) return null;
    return insights.find((r) => r.paramId === selectedCompId && r.direction === 'increase');
  }, [insights, selectedCompId]);

  const currentInsightDecrease = React.useMemo(() => {
    if (!insights || !selectedCompId) return null;
    return insights.find((r) => r.paramId === selectedCompId && r.direction === 'decrease');
  }, [insights, selectedCompId]);

  const selectedComp = components.find((c) => c.id === selectedCompId);

  return (
    <div className="space-y-3">
      {/* Standard E-Series Mode Card */}
      <AppCard className="p-3 bg-secondary/30 border-border/70">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <Label
              className="text-xs font-medium text-foreground cursor-pointer"
              htmlFor="e-series-toggle"
            >
              Standard E-series values
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Snap resistors and capacitors to standard E12/E24 decades
            </p>
          </div>
          <Switch
            id="e-series-toggle"
            checked={useESeries}
            onCheckedChange={onESeriesToggle}
            className="data-[state=checked]:bg-primary shrink-0"
          />
        </div>
      </AppCard>

      {/* Component Parameter Sliders */}
      <div className="space-y-2">
        {components.map((comp) => {
          const isOptional = comp.optional;
          const isEnabled = !isOptional || options[comp.id] !== false;
          const isActive = lastChanged === comp.id;
          const hasInsights = insights && insights.some((r) => r.paramId === comp.id);

          return (
            <AppCard
              key={comp.id}
              className={cn(
                'p-3 transition-colors border-border/60 bg-card/60 relative overflow-hidden',
                isActive && 'border-primary/50 bg-secondary/50',
                !isEnabled && 'opacity-60 bg-background/50'
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary" />
              )}

              <div className="flex flex-col gap-2">
                {isOptional && (
                  <div className="flex items-center justify-between pb-1.5 border-b border-border/40 text-xs">
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {isEnabled ? 'Component enabled' : 'Component bypassed'}
                    </span>
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor={`toggle-${comp.id}`}
                        className="text-[11px] text-muted-foreground cursor-pointer"
                      >
                        {isEnabled ? 'In circuit' : 'Bypassed'}
                      </Label>
                      <Switch
                        id={`toggle-${comp.id}`}
                        checked={options[comp.id] !== false}
                        onCheckedChange={() => onToggle(comp.id)}
                        className="scale-90 data-[state=checked]:bg-primary"
                      />
                    </div>
                  </div>
                )}

                <div className={!isEnabled ? 'pointer-events-none' : ''}>
                  <ParameterInput
                    label={comp.label}
                    value={params[comp.id] ?? comp.value}
                    min={comp.min}
                    max={comp.max}
                    step={
                      useESeries && (comp.type === 'resistor' || comp.type === 'capacitor')
                        ? (comp.max - comp.min) / 1000
                        : comp.step
                    }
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

      {/* Insight Dialog */}
      <Dialog open={insightDialogOpen} onOpenChange={setInsightDialogOpen}>
        <DialogContent className="max-w-md bg-card border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium flex items-center gap-2">
              <Sliders className="w-4 h-4 text-primary" />
              Parameter behavior: {selectedComp?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2 text-xs">
            {currentInsightIncrease && (
              <div className="p-3 bg-secondary/40 border border-border/60 rounded-md space-y-1.5">
                <div className="flex items-center gap-1.5 text-primary font-medium">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Increasing this parameter</span>
                </div>
                <div className="text-muted-foreground leading-relaxed pl-5">
                  <RenderLatexText text={currentInsightIncrease.insight} />
                </div>
              </div>
            )}
            {currentInsightDecrease && (
              <div className="p-3 bg-secondary/40 border border-border/60 rounded-md space-y-1.5">
                <div className="flex items-center gap-1.5 text-accent font-medium">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Decreasing this parameter</span>
                </div>
                <div className="text-muted-foreground leading-relaxed pl-5">
                  <RenderLatexText text={currentInsightDecrease.insight} />
                </div>
              </div>
            )}
            {!currentInsightIncrease && !currentInsightDecrease && (
              <p className="text-muted-foreground py-2">
                No special behavioral rules configured for this component.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
