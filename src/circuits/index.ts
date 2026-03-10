/**
 * Circuit registry — import all circuits here.
 * To add a new circuit: 1) create template + solver, 2) register below.
 */
import { CircuitTemplate, SolverFn } from '@/types/circuit';
import { bjtCeTemplate, bjtCeSolver } from './bjtCeAmplifier';
import { emitterFollowerTemplate, emitterFollowerSolver } from './emitterFollower';
import { rcLowPassTemplate, rcLowPassSolver } from './rcLowPass';

export interface CircuitEntry {
  template: CircuitTemplate;
  solver: SolverFn;
}

export const circuits: Record<string, CircuitEntry> = {
  bjt_voltage_divider_ce: { template: bjtCeTemplate, solver: bjtCeSolver },
  emitter_follower: { template: emitterFollowerTemplate, solver: emitterFollowerSolver },
  rc_low_pass: { template: rcLowPassTemplate, solver: rcLowPassSolver },
};

export const circuitList = Object.values(circuits).map(c => ({
  id: c.template.circuit_id,
  name: c.template.name,
  category: c.template.category,
}));
