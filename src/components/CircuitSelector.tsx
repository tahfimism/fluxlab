import * as React from 'react';
import { circuitList } from '@/circuits';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Check, ChevronsUpDown, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CircuitSelectorProps {
  circuitId: string;
  onChange: (id: string) => void;
}

export function CircuitSelector({ circuitId, onChange }: CircuitSelectorProps) {
  const [open, setOpen] = React.useState(false);

  const selectedCircuit = circuitList.find((c) => c.id === circuitId);

  // Group circuits by category
  const categories = React.useMemo(() => {
    const map = new Map<string, typeof circuitList>();
    circuitList.forEach((c) => {
      const list = map.get(c.category) || [];
      list.push(c);
      map.set(c.category, list);
    });
    return Array.from(map.entries());
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full sm:w-64 h-8 justify-between text-xs font-normal bg-card/60 border-border text-left px-2.5 hover:bg-secondary/60 hover:text-foreground transition-colors"
        >
          <div className="flex items-center gap-2 truncate">
            <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">
              {selectedCircuit ? selectedCircuit.name : 'Select circuit...'}
            </span>
          </div>
          <ChevronsUpDown className="ml-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0 bg-card border-border shadow-lg" align="start">
        <Command className="bg-transparent">
          <CommandInput placeholder="Search circuits..." className="h-9 text-xs" />
          <CommandList className="max-h-[320px] overflow-y-auto">
            <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
              No matching circuit found.
            </CommandEmpty>
            {categories.map(([category, circuits]) => (
              <CommandGroup key={category} heading={category.replace(/_/g, ' ')}>
                {circuits.map((c) => (
                  <CommandItem
                    key={c.id}
                    value={c.name}
                    onSelect={() => {
                      onChange(c.id);
                      setOpen(false);
                    }}
                    className="text-xs py-2 cursor-pointer aria-selected:bg-secondary/70 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Check
                        className={cn(
                          'h-3.5 w-3.5 shrink-0 text-primary',
                          circuitId === c.id ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      <span className="truncate text-foreground font-normal">{c.name}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
