import * as React from 'react';
import katex from 'katex';
import { DerivationStep } from '@/types/circuit';
import { cn } from '@/lib/utils';
import { Sigma } from 'lucide-react';

interface DerivationPaneProps {
  steps: DerivationStep[];
  lastChanged: string | null;
  setActiveComponent?: (id: string | null) => void;
  circuitId?: string;
  params?: Record<string, number>;
}

function RenderLatex({
  latex,
  className = '',
  onMouseOver,
  onMouseOut,
  highlight,
}: {
  latex: string;
  className?: string;
  onMouseOver?: (e: any) => void;
  onMouseOut?: () => void;
  highlight?: boolean;
}) {
  const html = React.useMemo(() => {
    try {
      const content = highlight ? `\\textcolor{#10b981}{${latex}}` : latex;
      return katex.renderToString(content, { throwOnError: false, displayMode: true, trust: true });
    } catch {
      return latex;
    }
  }, [latex, highlight]);

  return (
    <div
      className={cn("overflow-x-auto", className)}
      dangerouslySetInnerHTML={{ __html: html }}
      onMouseOver={onMouseOver}
      onMouseOut={onMouseOut}
    />
  );
}

export function DerivationPane({
  steps,
  lastChanged,
  setActiveComponent,
}: DerivationPaneProps) {
  const handleMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!setActiveComponent) return;
    const target = e.target as HTMLElement;
    if (target.textContent) {
      const match = target.textContent.match(/\b(R[1-9]|C[1-9]|RC|RE|RB|RL|VCC)\b/);
      if (match) {
        setActiveComponent(match[1]);
      }
    }
  };

  const handleMouseOut = () => {
    if (setActiveComponent) setActiveComponent(null);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div>
          <h2 className="text-sm font-medium text-foreground tracking-tight flex items-center gap-2">
            <Sigma className="w-4 h-4 text-primary" />
            Mathematical derivation
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Step-by-step analytical equations with active component parameter substitutions
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div
            key={i}
            className="p-4 sm:p-5 rounded-lg border border-border/60 bg-card/40 space-y-3 transition-colors"
          >
            {/* Step header */}
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono font-medium text-muted-foreground px-2 py-0.5 rounded bg-secondary/60">
                Step {i + 1}
              </span>
              <span className="text-xs sm:text-sm font-medium text-foreground">
                {step.label}
              </span>
            </div>

            <div className="space-y-2.5 sm:pl-2">
              {/* Description */}
              {step.description && (
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              )}

              {/* Symbolic formula */}
              <div className="overflow-x-auto py-1">
                <RenderLatex
                  latex={step.latex}
                  className="text-sm w-max min-w-full text-foreground"
                  onMouseOver={handleMouseOver}
                  onMouseOut={handleMouseOut}
                />
              </div>

              {/* Substituted values */}
              {step.substituted && (
                <div className="overflow-x-auto py-1 text-muted-foreground">
                  <RenderLatex
                    latex={`\\textcolor{#f59e0b}{${step.substituted}}`}
                    className="text-xs sm:text-sm w-max min-w-full"
                  />
                </div>
              )}

              {/* Computed result */}
              {step.result && (
                <div className="pt-1">
                  <div className="inline-flex items-center px-3 py-1 rounded bg-secondary/60 border border-primary/30">
                    <RenderLatex
                      latex={step.result}
                      highlight={true}
                      className="text-sm font-medium"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
