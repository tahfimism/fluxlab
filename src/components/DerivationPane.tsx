import * as React from 'react';
import katex from 'katex';
import { DerivationStep } from '@/types/circuit';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

interface DerivationPaneProps {
  steps: DerivationStep[];
  lastChanged: string | null;
  setActiveComponent?: (id: string | null) => void;
  isLearningMode?: boolean;
}

function RenderLatex({ latex, className = '', onMouseOver, onMouseOut, highlight }: { latex: string; className?: string; onMouseOver?: (e: any) => void; onMouseOut?: () => void; highlight?: boolean }) {
  const html = React.useMemo(() => {
    try {
      // Force text color based on highlight flag for final results
      const content = highlight ? `\\textcolor{#10b981}{${latex}}` : latex;
      return katex.renderToString(content, { throwOnError: false, displayMode: true, trust: true });
    } catch {
      return latex;
    }
  }, [latex, highlight]);

  return <div className={cn("overflow-x-auto", className)} dangerouslySetInnerHTML={{ __html: html }} onMouseOver={onMouseOver} onMouseOut={onMouseOut} />;
}

export function DerivationPane({ steps, lastChanged, setActiveComponent, isLearningMode = false }: DerivationPaneProps) {
  const handleMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!setActiveComponent) return;
    const target = e.target as HTMLElement;
    if (target.textContent) {
      const match = target.textContent.match(/\b(R[1-9]|C[1-9]|RC|RE|RB|VCC)\b/);
      if (match) {
        setActiveComponent(match[1]);
      }
    }
  };

  const handleMouseOut = () => {
    if (setActiveComponent) setActiveComponent(null);
  };

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto bg-background">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <h2 className="text-xl font-sans font-semibold text-foreground tracking-tight">
          Derivation Analysis
        </h2>
        {isLearningMode && (
          <span className="flex items-center gap-1.5 text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded-md">
            <Info className="w-3.5 h-3.5" /> Learning Mode Active
          </span>
        )}
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <Collapsible key={i} defaultOpen className="group border border-border/40 bg-card rounded-xl overflow-hidden shadow-sm">
            <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:bg-muted/50">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-mono font-bold text-foreground">
                  {i + 1}
                </span>
                <span className="text-sm font-sans font-medium text-foreground tracking-wide">
                  {step.label}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
            </CollapsibleTrigger>

            <CollapsibleContent className="px-4 pb-5 pt-1 space-y-4">
              <div className="pl-9 space-y-5">

                {/* Mathematical Equation */}
                <div className="bg-background/50 rounded-lg p-4 border border-border/30 overflow-x-auto flex justify-center py-6">
                   <RenderLatex latex={step.latex} className="text-lg w-max min-w-full" onMouseOver={handleMouseOver} onMouseOut={handleMouseOut} />
                </div>

                {/* Substituted values */}
                {step.substituted && (
                  <div className="bg-background/50 rounded-lg p-4 border border-border/30 overflow-x-auto flex justify-center py-4">
                    <RenderLatex
                      latex={`\\textcolor{#f59e0b}{${step.substituted}}`}
                      className="text-base w-max min-w-full"
                    />
                  </div>
                )}

                {/* Learning Mode Explanation */}
                {isLearningMode && step.description && (
                  <div className="bg-primary/5 border-l-2 border-primary/50 p-3 rounded-r-md">
                    <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                )}

                {/* Final Result for this step */}
                {step.result && (
                  <div className="flex justify-end pt-2">
                    <div className="bg-primary/10 border border-primary/20 px-6 py-3 rounded-lg shadow-sm">
                      <RenderLatex
                        latex={step.result}
                        highlight={true}
                        className="text-lg font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
