/**
 * useCircuitSolver — connects component controls to solver engine.
 * Recomputes on every parameter/option change with <500ms target.
 */
import { useState, useMemo, useCallback, useDeferredValue } from 'react';
import { circuits } from '@/circuits';
import { SolverOutput, SweepResult } from '@/types/circuit';

export function useCircuitSolver(initialCircuitId = 'bjt_voltage_divider_ce') {
  const [circuitId, setCircuitId] = useState(initialCircuitId);
  const entry = circuits[circuitId] || circuits['bjt_voltage_divider_ce'];
  const template = entry.template;

  // Initialize params from template defaults
  const [params, setParams] = useState<Record<string, number>>(() => {
    const p: Record<string, number> = {};
    template.components.forEach(c => { p[c.id] = c.value; });
    return p;
  });

  const [options, setOptions] = useState<Record<string, boolean>>(() => {
    const o: Record<string, boolean> = {};
    template.components.filter(c => c.optional).forEach(c => { o[c.id] = c.enabled !== false; });
    return o;
  });

  const [lastChanged, setLastChanged] = useState<string | null>(null);

  const switchCircuit = useCallback((id: string) => {
    const e = circuits[id];
    if (!e) return;
    setCircuitId(id);
    const p: Record<string, number> = {};
    e.template.components.forEach(c => { p[c.id] = c.value; });
    setParams(p);
    const o: Record<string, boolean> = {};
    e.template.components.filter(c => c.optional).forEach(c => { o[c.id] = c.enabled !== false; });
    setOptions(o);
    setLastChanged(null);
  }, []);

  const updateParam = useCallback((id: string, value: number) => {
    setParams(prev => ({ ...prev, [id]: value }));
    setLastChanged(id);
  }, []);

  const toggleOption = useCallback((id: string) => {
    setOptions(prev => ({ ...prev, [id]: !prev[id] }));
    setLastChanged(id);
  }, []);

  const deferredParams = useDeferredValue(params);
  const deferredOptions = useDeferredValue(options);

  // Memoized solver output — recomputes when params/options change
  const output: SolverOutput = useMemo(() => {
    return entry.solver(deferredParams, deferredOptions);
  }, [entry, deferredParams, deferredOptions]);

  // Sweep function
  const runSweep = useCallback((sweepParam: string, min: number, max: number, steps: number): SweepResult => {
    const results: SweepResult['results'] = [];
    const values: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const val = min + (max - min) * i / steps;
      values.push(val);
      const sweepParams = { ...params, [sweepParam]: val };
      const r = entry.solver(sweepParams, options);
      results.push({
        value: val,
        gain_db: r.small_signal.Av_midband ? 20 * Math.log10(Math.abs(r.small_signal.Av_midband)) : undefined,
      });
    }
    return { parameter: sweepParam, values, results };
  }, [entry, params, options]);

  return {
    circuitId,
    template: entry.template,
    params,
    options,
    output,
    lastChanged,
    switchCircuit,
    updateParam,
    toggleOption,
    runSweep,
  };
}
