/**
 * Circuit registry — dynamically imports all circuits.
 * To add a new circuit: 1) create template + solver in this folder.
 */
import { CircuitTemplate, SolverFn } from '@/types/circuit';

export interface CircuitEntry {
  template: CircuitTemplate;
  solver: SolverFn;
}

const circuitModules = import.meta.glob('./*.ts', { eager: true });

export const circuits: Record<string, CircuitEntry> = {};

for (const path in circuitModules) {
  if (path === './index.ts') continue;
  const mod = circuitModules[path] as any;

  const templateKey = Object.keys(mod).find(k => k.endsWith('Template') || k.toLowerCase().includes('template'));
  const solverKey = Object.keys(mod).find(k => k.endsWith('Solver') || k.toLowerCase().includes('solver'));

  if (templateKey && solverKey && mod[templateKey]?.circuit_id) {
    circuits[mod[templateKey].circuit_id] = {
      template: mod[templateKey],
      solver: mod[solverKey]
    };
  }
}

export const circuitList = Object.values(circuits).map(c => ({
  id: c.template.circuit_id,
  name: c.template.name,
  category: c.template.category,
  description: c.template.description,
  componentCount: c.template.components?.length || 0,
  hasDcBias: !!c.template.analysis?.dc_bias,
}));
