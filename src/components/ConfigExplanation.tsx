/**
 * ConfigExplanation — collapsible section showing circuit configuration details.
 */
import { ConfigSection } from '@/types/circuit';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface ConfigExplanationProps {
  sections: ConfigSection[];
  circuitName: string;
}

export function ConfigExplanation({ sections, circuitName }: ConfigExplanationProps) {
  const [open, setOpen] = useState(false);

  if (!sections || sections.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border-b border-border">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full flex justify-between items-center rounded-none px-3 py-2.5 h-auto hover:bg-muted/50 focus-visible:ring-inset gap-2"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
              Configuration Guide
            </span>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3 pb-3">
        <div className="space-y-4">
          {sections.map((section, i) => (
            <div key={i} className="group border-l-2 border-primary/20 pl-3">
              <div className="text-[12px] font-mono font-bold text-primary uppercase tracking-widest mb-1.5">
                {section.title}
              </div>
              <p className="text-[13px] font-prose text-foreground/90 leading-relaxed">
                {section.content}
              </p>
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
