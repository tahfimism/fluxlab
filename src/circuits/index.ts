/**
 * Circuit registry — import all circuits here.
 * To add a new circuit: 1) create template + solver, 2) register below.
 */
import { CircuitTemplate, SolverFn } from '@/types/circuit';
import { bjtCeTemplate, bjtCeSolver } from './bjtCeAmplifier';
import { emitterFollowerTemplate, emitterFollowerSolver } from './emitterFollower';
import { rcLowPassTemplate, rcLowPassSolver } from './rcLowPass';
import { bjtFixedBiasTemplate, bjtFixedBiasSolver } from './bjtFixedBias';
import { bjtEmitterFeedbackBiasTemplate, bjtEmitterFeedbackBiasSolver } from './bjtEmitterFeedbackBias';
import { bjtCollectorFeedbackBiasTemplate, bjtCollectorFeedbackBiasSolver } from './bjtCollectorFeedbackBias';
import { bjtVoltageDividerBiasTemplate, bjtVoltageDividerBiasSolver } from './bjtVoltageDividerBias';
import { diodeCharacteristicsTemplate, diodeCharacteristicsSolver } from './diodeCharacteristics';
import { bjtInputCharacteristicsTemplate, bjtInputCharacteristicsSolver } from './bjtInputCharacteristics';
import { bjtOutputCharacteristicsTemplate, bjtOutputCharacteristicsSolver } from './bjtOutputCharacteristics';
import { bjtFixedBiasDcTemplate, bjtFixedBiasDcSolver } from './bjtFixedBiasDC';
import { bjtEmitterBiasDcTemplate, bjtEmitterBiasDcSolver } from './bjtEmitterBiasDC';
import { bjtVoltageDividerDcTemplate, bjtVoltageDividerDcSolver } from './bjtVoltageDividerDc';
import { bjtEmitterFollowerDcTemplate, bjtEmitterFollowerDcSolver } from './bjtEmitterFollowerDc';
import { bjtDarlingtonDcTemplate, bjtDarlingtonDcSolver } from './bjtDarlingtonDc';
import { bjtCommonBaseDcTemplate, bjtCommonBaseDcSolver } from './bjtCommonBaseDc';
import { bjtCollectorFeedbackDcTemplate, bjtCollectorFeedbackDcSolver } from './bjtCollectorFeedbackDc';
import { bjtCascodeDcTemplate, bjtCascodeDcSolver } from './bjtCascodeDc';

export interface CircuitEntry {
  template: CircuitTemplate;
  solver: SolverFn;
}

export const circuits: Record<string, CircuitEntry> = {
  bjt_voltage_divider_ce: { template: bjtCeTemplate, solver: bjtCeSolver },
  emitter_follower: { template: emitterFollowerTemplate, solver: emitterFollowerSolver },
  rc_low_pass: { template: rcLowPassTemplate, solver: rcLowPassSolver },
  bjt_fixed_bias: { template: bjtFixedBiasTemplate, solver: bjtFixedBiasSolver },
  bjt_emitter_feedback_bias: { template: bjtEmitterFeedbackBiasTemplate, solver: bjtEmitterFeedbackBiasSolver },
  bjt_collector_feedback_bias: { template: bjtCollectorFeedbackBiasTemplate, solver: bjtCollectorFeedbackBiasSolver },
  bjt_voltage_divider_bias: { template: bjtVoltageDividerBiasTemplate, solver: bjtVoltageDividerBiasSolver },
  diode_characteristics: { template: diodeCharacteristicsTemplate, solver: diodeCharacteristicsSolver },
  bjt_input_characteristics: { template: bjtInputCharacteristicsTemplate, solver: bjtInputCharacteristicsSolver },
  bjt_output_characteristics: { template: bjtOutputCharacteristicsTemplate, solver: bjtOutputCharacteristicsSolver },
  bjt_fixed_bias_dc: { template: bjtFixedBiasDcTemplate, solver: bjtFixedBiasDcSolver },
  bjt_emitter_bias_dc: { template: bjtEmitterBiasDcTemplate, solver: bjtEmitterBiasDcSolver },
  bjt_voltage_divider_dc: { template: bjtVoltageDividerDcTemplate, solver: bjtVoltageDividerDcSolver },
  bjt_emitter_follower_dc: { template: bjtEmitterFollowerDcTemplate, solver: bjtEmitterFollowerDcSolver },
  bjt_darlington_dc: { template: bjtDarlingtonDcTemplate, solver: bjtDarlingtonDcSolver },
  bjt_common_base_dc: { template: bjtCommonBaseDcTemplate, solver: bjtCommonBaseDcSolver },
  bjt_collector_feedback_dc: { template: bjtCollectorFeedbackDcTemplate, solver: bjtCollectorFeedbackDcSolver },
  bjt_cascode_dc: { template: bjtCascodeDcTemplate, solver: bjtCascodeDcSolver },
};

export const circuitList = Object.values(circuits).map(c => ({
  id: c.template.circuit_id,
  name: c.template.name,
  category: c.template.category,
}));
