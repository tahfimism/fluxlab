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
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <label
          className="text-sm font-medium cursor-pointer hover:text-primary transition-colors flex items-center gap-1.5"
          onClick={infoClick}
        >
          {label}
        </label>
        <div className="flex items-center gap-2">
          <Input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="h-7 w-20 text-right font-mono text-sm bg-card border-border/50 px-2 py-1 focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
          />
          <span className="text-xs font-mono text-muted-foreground w-8">{unit}</span>
        </div>
      </div>
      <div className="px-1">
        <Slider
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={(vals) => onChange(vals[0])}
          className="py-1 cursor-grab active:cursor-grabbing"
        />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground/60 font-mono px-1">
        <span>{formatEngineering(min)}{unit}</span>
        <span>{formatEngineering(max)}{unit}</span>
      </div>
    </div>
  );
}

export function AppSlider(props: React.ComponentProps<typeof Slider>) {
  return <Slider className="cursor-grab active:cursor-grabbing" {...props} />;
}
