/**
 * ConfigExplanation — collapsible section showing circuit configuration details.
 */
import * as React from 'react';
import { ConfigSection } from '@/types/circuit';
import { BookOpen } from 'lucide-react';
import { AppCard } from '@/components/AppCard';
import { RenderLatexText } from '@/components/RenderLatexText';

interface ConfigExplanationProps {
  sections: ConfigSection[];
  circuitName: string;
}

export function ConfigExplanation({ sections, circuitName }: ConfigExplanationProps) {
  if (!sections || sections.length === 0) return null;

  return (
    <div className="flex flex-col h-full bg-background p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-2 pb-4 border-b border-border">
        <BookOpen className="w-5 h-5 text-primary" />
        <h2 className="text-sm font-mono font-bold text-foreground uppercase tracking-widest">
          {circuitName} Configuration Guide
        </h2>
      </div>

      <div className="space-y-4">
        {sections.map((section, i) => (
          <AppCard key={i} className="p-4 sm:p-5 bg-card/50 border-border/50 hover:border-border transition-colors">
            <h3 className="text-xs font-mono font-bold text-primary/90 uppercase tracking-widest mb-2.5">
              {section.title}
            </h3>
            <p className="text-sm font-prose text-muted-foreground leading-relaxed">
              <RenderLatexText text={section.content} />
            </p>
          </AppCard>
        ))}
      </div>
    </div>
  );
}
