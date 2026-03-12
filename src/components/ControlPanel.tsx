/**
 * ControlPanel — sliders, numeric inputs, and toggle switches for circuit parameters.
 */
import { ComponentDef, InsightRule } from '@/types/circuit';
import { Slider } from '@/components/ui/slider';
import * as React from 'react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { snapToESeries, E24_VALUES } from '@/lib/eSeries';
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

function NumericInput({
  compId,
  value,
  min,
  max,
  step,
  disabled,
  onCommit,
}: {
  compId: string;
  value: number;
  min: number;
  max: number;
  step: number | string;
  disabled: boolean;
  onCommit: (id: string, val: number) => void;
}) {
  const [localValue, setLocalValue] = React.useState<string>(value.toString());

  React.useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const handleCommit = () => {
    let parsed = parseFloat(localValue);
    if (isNaN(parsed)) {
      setLocalValue(value.toString());
      return;
    }

    // Clamp to min/max
    if (parsed < min) parsed = min;
    if (parsed > max) parsed = max;

    setLocalValue(parsed.toString());
    onCommit(compId, parsed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommit();
      e.currentTarget.blur();
    }
  };

  return (
    <Input
      type="number"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleCommit}
      onKeyDown={handleKeyDown}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className="w-20 h-6 text-xs bg-background border-border font-mono text-right"
    />
  );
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
      <div className="flex items-center justify-between p-2 border border-border rounded-sm bg-muted/10 mb-4">
        <Label className="text-xs font-mono text-foreground cursor-pointer" htmlFor="e-series-toggle">
          Use Standard E-Series Components
        </Label>
        <Switch
          id="e-series-toggle"
          checked={useESeries}
          onCheckedChange={onESeriesToggle}
          className="scale-75"
        />
      </div>

      {components.map(comp => {
        const isOptional = comp.optional;
        const isEnabled = !isOptional || options[comp.id] !== false;
        const isActive = lastChanged === comp.id;

        return (
          <div
            key={comp.id}
            className={`p-2 border rounded-sm transition-colors ${
              isActive ? 'border-primary bg-primary/5' : 'border-border'
            } ${!isEnabled ? 'opacity-40' : ''}`}
          >
            <div className="flex items-center justify-between mb-1">
              <div
                className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => handleLabelClick(comp.id)}
                title="Click for insights"
              >
                <Label className="text-xs font-mono text-foreground cursor-pointer">
                  {comp.label}
                  {comp.unit && <span className="text-muted-foreground ml-1">({comp.unit})</span>}
                </Label>
                {insights && insights.some(r => r.paramId === comp.id) && (
                  <Info className="w-3 h-3 text-primary/60" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <NumericInput
                  compId={comp.id}
                  value={params[comp.id] ?? comp.value}
                  min={comp.min}
                  max={comp.max}
                  step={useESeries && (comp.type === 'resistor' || comp.type === 'capacitor') ? 'any' : comp.step}
                  disabled={!isEnabled}
                  onCommit={onParamChange}
                />
                {isOptional && (
                  <Switch
                    checked={options[comp.id] !== false}
                    onCheckedChange={() => onToggle(comp.id)}
                    className="scale-75"
                  />
                )}
              </div>
            </div>
            {isEnabled && (
              <Slider
                value={[params[comp.id] ?? comp.value]}
                onValueChange={([v]) => onParamChange(comp.id, v)}
                min={comp.min}
                max={comp.max}
                step={useESeries && (comp.type === 'resistor' || comp.type === 'capacitor') ? (comp.max - comp.min) / 1000 : comp.step}
                className="mt-1"
              />
            )}
          </div>
        );
      })}

      <Dialog open={insightDialogOpen} onOpenChange={setInsightDialogOpen}>
        <DialogContent className="sm:max-w-md bg-background border-border">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono text-primary flex items-center gap-2 uppercase tracking-widest">
              <Info className="w-4 h-4" />
              Insights: {selectedComp?.label || selectedCompId}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {!currentInsightIncrease && !currentInsightDecrease && (
              <p className="text-xs text-muted-foreground font-mono">
                No specific insights available for this parameter.
              </p>
            )}

            {currentInsightIncrease && (
              <div className="bg-primary/5 border border-primary/20 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-foreground font-mono">
                    When Increasing
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1">
                  {currentInsightIncrease.messages.map((msg, i) => (
                    <li key={i} className="text-xs text-muted-foreground font-sans">
                      {msg}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentInsightDecrease && (
              <div className="bg-primary/5 border border-primary/20 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="w-4 h-4 text-rose-500" />
                  <span className="text-xs font-bold text-foreground font-mono">
                    When Decreasing
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1">
                  {currentInsightDecrease.messages.map((msg, i) => (
                    <li key={i} className="text-xs text-muted-foreground font-sans">
                      {msg}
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
