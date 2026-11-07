/**
 * ConfigExplanation — Collapsible section showing circuit configuration details.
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
      <div className="flex items-center gap-2 pb-3 border-b border-border/60">
        <BookOpen className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-medium text-foreground tracking-tight">
          {circuitName} circuit guide
        </h2>
      </div>

      <div className="space-y-4">
        {sections.map((section, i) => (
          <AppCard key={i} className="p-4 sm:p-5 bg-card/60 border-border/60 hover:border-border transition-colors">
            <h3 className="text-xs font-medium text-foreground tracking-tight mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              {section.title}
            </h3>
            <div className="text-xs text-muted-foreground leading-relaxed">
              <RenderLatexText text={section.content} />
            </div>
          </AppCard>
        ))}
      </div>
    </div>
  );
}
