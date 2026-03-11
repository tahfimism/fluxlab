/**
 * ControlPanel — sliders, numeric inputs, and toggle switches for circuit parameters.
 */
import { ComponentDef } from '@/types/circuit';
import { Slider } from '@/components/ui/slider';
import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { snapToESeries, E24_VALUES } from '@/lib/eSeries';

interface ControlPanelProps {
  components: ComponentDef[];
  params: Record<string, number>;
  options: Record<string, boolean>;
  lastChanged: string | null;
  useESeries: boolean;
  onParamChange: (id: string, value: number) => void;
  onToggle: (id: string) => void;
  onESeriesToggle: (enabled: boolean) => void;
}

export function ControlPanel({ components, params, options, lastChanged, useESeries, onParamChange, onToggle, onESeriesToggle }: ControlPanelProps) {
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
              <Label className="text-xs font-mono text-foreground">
                {comp.label}
                {comp.unit && <span className="text-muted-foreground ml-1">({comp.unit})</span>}
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={params[comp.id] ?? comp.value}
                  onChange={e => onParamChange(comp.id, parseFloat(e.target.value) || comp.value)}
                  min={comp.min}
                  max={comp.max}
                  step={useESeries && (comp.type === 'resistor' || comp.type === 'capacitor') ? 'any' : comp.step}
                  disabled={!isEnabled}
                  className="w-20 h-6 text-xs bg-background border-border font-mono text-right"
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
    </div>
  );
}
