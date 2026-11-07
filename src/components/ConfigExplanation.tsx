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
    <div className="flex flex-col h-full bg-background p-4 sm:p-6 lg:p-8 space-y-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
        <BookOpen className="w-4 h-4 text-primary shrink-0" />
        <div>
          <h2 className="text-sm font-medium text-foreground">
            {circuitName} circuit guide
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Operational theory, biasing principles, and small-signal model behavior
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section, i) => (
          <div key={i} className="p-5 rounded-lg bg-card/40 border border-border/50 space-y-2">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <span>{section.title}</span>
            </h3>
            <div className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-3.5">
              <RenderLatexText text={section.content} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
