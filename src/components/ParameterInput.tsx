import * as React from 'react';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { HelpCircle } from 'lucide-react';

export interface ParameterInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (val: number) => void;
  className?: string;
  infoClick?: () => void;
}

export function ParameterInput({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit,
  onChange,
  className,
  infoClick,
}: ParameterInputProps) {
  const [inputValue, setInputValue] = React.useState(value.toString());

  // Update input text when external value changes
  React.useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed) && parsed >= min && parsed <= max) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    const parsed = parseFloat(inputValue);
    if (isNaN(parsed) || parsed < min) {
      setInputValue(min.toString());
      onChange(min);
    } else if (parsed > max) {
      setInputValue(max.toString());
      onChange(max);
    } else {
      setInputValue(parsed.toString());
      onChange(parsed);
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <label
            className={cn(
              "text-xs font-medium text-foreground select-none",
              infoClick && "cursor-pointer hover:text-primary transition-colors flex items-center gap-1"
            )}
            onClick={infoClick}
          >
            <span className="font-mono">{label}</span>
            {infoClick && (
              <HelpCircle className="w-3 h-3 text-muted-foreground hover:text-primary transition-colors shrink-0" />
            )}
          </label>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="h-7 w-20 text-right font-mono text-xs tabular-nums bg-background/80 border-border px-2 py-0.5 rounded focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary"
          />
          <span className="text-xs font-mono text-muted-foreground w-8 shrink-0 text-left">
            {unit}
          </span>
        </div>
      </div>

      <div className="px-0.5">
        <Slider
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={(vals) => onChange(vals[0])}
          className="cursor-grab active:cursor-grabbing py-1 touch-none"
        />
      </div>
    </div>
  );
}

export function AppSlider(props: React.ComponentProps<typeof Slider>) {
  return <Slider className="cursor-grab active:cursor-grabbing" {...props} />;
}
