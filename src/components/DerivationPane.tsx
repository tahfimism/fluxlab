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
}

function RenderLatex({ latex, className = '' }: { latex: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (ref.current) {
      try {
        katex.render(latex, ref.current, {
          throwOnError: false,
          displayMode: true,
          trust: true,
        });
      } catch {
        if (ref.current) ref.current.textContent = latex;
      }
    }
  }, [latex]);

  return <div ref={ref} className={className} />;
}

export function DerivationPane({ steps, lastChanged }: DerivationPaneProps) {
  return (
    <div className="space-y-4 p-4">
      <h2 className="text-sm font-mono font-bold text-primary uppercase tracking-wider mb-4">
        Step-by-Step Derivation
      </h2>

      {steps.map((step, i) => (
        <div key={i} className="border-l-2 border-border pl-3 pb-3">
          <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wide">
            {i + 1}. {step.label}
          </div>

          {/* Optional description/explanation */}
          {step.description && (
            <p className="text-sm text-muted-foreground mb-2 leading-relaxed">
              {step.description}
            </p>
          )}

          {/* Symbolic formula */}
          <RenderLatex latex={step.latex} className="text-foreground mb-1" />

          {/* Substituted values — highlighted */}
          {step.substituted && (
            <div className="katex-highlight">
              <RenderLatex
                latex={`\\textcolor{#FFD700}{${step.substituted}}`}
                className="mb-1"
              />
            </div>
          )}

          {/* Result */}
          {step.result && (
            <RenderLatex
              latex={`\\boxed{${step.result}}`}
              className="text-primary"
            />
          )}
        </div>
      ))}
    </div>
  );
}
