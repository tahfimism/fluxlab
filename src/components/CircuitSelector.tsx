/**
 * CircuitSelector — dropdown to switch between circuits.
 */
import { circuitList } from '@/circuits';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CircuitSelectorProps {
  circuitId: string;
  onChange: (id: string) => void;
}

export function CircuitSelector({ circuitId, onChange }: CircuitSelectorProps) {
  return (
    <Select value={circuitId} onValueChange={onChange}>
      <SelectTrigger className="w-64 h-8 text-xs font-mono bg-surface border-border">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-card border-border">
        {circuitList.map(c => (
          <SelectItem key={c.id} value={c.id} className="text-xs font-mono">
            <span className="text-muted-foreground mr-2">[{c.category}]</span>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
