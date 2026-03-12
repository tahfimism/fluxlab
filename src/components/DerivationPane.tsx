/**
 * DerivationPane — renders step-by-step KaTeX derivations.
 * Highlights substituted values in Kapton Yellow (#FFD700).
 */
import * as React from 'react';
import katex from 'katex';
import { DerivationStep } from '@/types/circuit';

interface DerivationPaneProps {
  steps: DerivationStep[];
  lastChanged: string | null;
  setActiveComponent?: (id: string | null) => void;
}

function RenderLatex({ latex, className = '', onMouseOver, onMouseOut }: { latex: string; className?: string; onMouseOver?: (e: any) => void; onMouseOut?: () => void; }) {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, { throwOnError: false, displayMode: true, trust: true });
    } catch {
      return latex;
    }
  }, [latex]);

  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} onMouseOver={onMouseOver} onMouseOut={onMouseOut} />;
}

export function DerivationPane({ steps, lastChanged, setActiveComponent }: DerivationPaneProps) {
  const handleMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!setActiveComponent) return;
    const target = e.target as HTMLElement;
    // Very basic heuristic to find component IDs in derivations (e.g. text containing R1, C1, etc.)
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
    <div className="space-y-4 p-4">
      <h2 className="text-base font-mono font-bold text-primary uppercase tracking-wider mb-4">
        Step-by-Step Derivation
      </h2>

      {steps.map((step, i) => (
        <div key={i} className="border-l-2 border-border pl-3 pb-3">
          <div className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wide">
            {i + 1}. {step.label}
          </div>

          {/* Optional description/explanation */}
          {step.description && (
            <p className="text-base text-muted-foreground mb-2 leading-relaxed">
              {step.description}
            </p>
          )}

          {/* Symbolic formula */}
          <div className="max-w-full overflow-x-auto pb-2">
            <RenderLatex latex={step.latex} className="text-foreground mb-1 w-max min-w-full" onMouseOver={handleMouseOver} onMouseOut={handleMouseOut} />
          </div>

          {/* Substituted values — highlighted */}
          {step.substituted && (
            <div className="katex-highlight max-w-full overflow-x-auto pb-2">
              <RenderLatex
                latex={`\\textcolor{#FFD700}{${step.substituted}}`}
                className="mb-1 w-max min-w-full"
              />
            </div>
          )}

          {/* Result */}
          {step.result && (
            <div className="max-w-full overflow-x-auto pb-2">
              <RenderLatex
                latex={`\\boxed{${step.result}}`}
                className="text-primary w-max min-w-full"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
