import * as React from 'react';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatEngineering } from '@/lib/utils';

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
      <div className="flex items-center justify-between">
        <label
          className="text-[11px] font-bold cursor-pointer hover:text-primary transition-colors flex items-center gap-1.5"
          onClick={infoClick}
        >
          {label}
        </label>
        <div className="flex items-center gap-1">
          <Input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="h-6 w-16 text-right font-mono text-[11px] bg-card border-border/50 px-1.5 py-0.5 focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
          />
          <span className="text-[10px] font-mono text-muted-foreground w-6">{unit}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 px-1">
        <span className="text-[9px] text-muted-foreground/60 font-mono shrink-0 w-8 text-right">{formatEngineering(min)}{unit}</span>
        <div className="flex-1">
          <Slider
            value={[value]}
            min={min}
            max={max}
            step={step}
            onValueChange={(vals) => onChange(vals[0])}
            className="py-1 cursor-grab active:cursor-grabbing"
          />
        </div>
        <span className="text-[9px] text-muted-foreground/60 font-mono shrink-0 w-8">{formatEngineering(max)}{unit}</span>
      </div>
    </div>
  );
}

export function AppSlider(props: React.ComponentProps<typeof Slider>) {
  return <Slider className="cursor-grab active:cursor-grabbing" {...props} />;
}
