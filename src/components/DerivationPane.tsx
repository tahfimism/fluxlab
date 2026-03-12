import * as React from 'react';
import katex from 'katex';
import { DerivationStep } from '@/types/circuit';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { InteractiveSchematic } from './InteractiveSchematic';

interface DerivationPaneProps {
  steps: DerivationStep[];
  lastChanged: string | null;
  setActiveComponent?: (id: string | null) => void;
  isLearningMode?: boolean;
  circuitId?: string;
  params?: Record<string, number>;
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

export function DerivationPane({ steps, lastChanged, setActiveComponent, isLearningMode = false, circuitId, params }: DerivationPaneProps) {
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
    <div className="space-y-6 p-4 max-w-3xl mx-auto bg-background">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-border/30">
        <h2 className="text-base font-sans font-semibold text-foreground tracking-tight">
          Derivation Analysis
        </h2>
        {isLearningMode && (
          <span className="flex items-center gap-1.5 text-[10px] font-mono text-primary bg-primary/10 px-2 py-1 rounded-sm">
            <Info className="w-3 h-3" /> Learning Mode Active
          </span>
        )}
      </div>

      {circuitId && (
        <div className="mb-8 rounded-lg flex items-center justify-center bg-[#0A0A0B] h-[200px] border border-border overflow-hidden opacity-90 pointer-events-none">
          <InteractiveSchematic circuitId={circuitId} params={params || {}} activeComponent={null} />
        </div>
      )}

      <div className="space-y-8">
        {steps.map((step, i) => (
          <div key={i} className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-mono font-bold text-muted-foreground/50">
                {i + 1}.
              </span>
              <span className="text-sm font-sans font-medium text-foreground">
                {step.label}
              </span>
            </div>

            <div className="pl-6 space-y-3">
              {/* Learning Mode Explanation */}
              {isLearningMode && step.description && (
                <p className="text-xs font-sans text-muted-foreground leading-relaxed border-l-2 border-primary/30 pl-3">
                  {step.description}
                </p>
              )}

              {/* Mathematical Equation */}
              <div className="overflow-x-auto flex py-1">
                 <RenderLatex latex={step.latex} className="text-base w-max min-w-full" onMouseOver={handleMouseOver} onMouseOut={handleMouseOut} />
              </div>

              {/* Substituted values */}
              {step.substituted && (
                <div className="overflow-x-auto flex py-1 text-muted-foreground/80">
                  <RenderLatex
                    latex={`\\textcolor{#d97706}{${step.substituted}}`}
                    className="text-sm w-max min-w-full"
                  />
                </div>
              )}

              {/* Final Result for this step */}
              {step.result && (
                <div className="flex mt-1">
                  <RenderLatex
                    latex={step.result}
                    highlight={true}
                    className="text-base font-medium py-1 px-3 border-l-2 border-primary/50 bg-primary/5 rounded-r-sm"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
