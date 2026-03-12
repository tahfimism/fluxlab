import * as React from 'react';
import { circuitList } from '@/circuits';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CircuitSelectorProps {
  circuitId: string;
  onChange: (id: string) => void;
}

export function CircuitSelector({ circuitId, onChange }: CircuitSelectorProps) {
  const [open, setOpen] = React.useState(false);

  const selectedCircuit = circuitList.find(c => c.id === circuitId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full sm:w-64 h-8 justify-between text-xs font-mono bg-surface border-border text-left px-3 hover:bg-muted/50 transition-colors"
        >
          <span className="truncate">
            {selectedCircuit ? selectedCircuit.name : "Select circuit..."}
          </span>
          <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0 bg-card border-border shadow-md" align="start">
        <Command className="bg-transparent">
          <CommandInput placeholder="Search circuits..." className="h-9 text-xs font-mono" />
          <CommandList className="max-h-[300px] overflow-y-auto">
            <CommandEmpty className="py-6 text-center text-sm font-sans text-muted-foreground">No circuit found.</CommandEmpty>
            <CommandGroup>
              {circuitList.map((c) => (
                <CommandItem
                  key={c.id}
                  value={c.name} // Search matches on name
                  onSelect={() => {
                    onChange(c.id);
                    setOpen(false);
                  }}
                  className="text-xs font-mono py-2 cursor-pointer aria-selected:bg-primary/10"
                >
                  <Check
                    className={cn(
                      "mr-2 h-3.5 w-3.5 shrink-0 text-primary",
                      circuitId === c.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="truncate text-foreground font-semibold">{c.name}</span>
                    <span className="text-[10px] text-muted-foreground truncate uppercase tracking-widest">{c.category}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
