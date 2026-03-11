/**
 * useCircuitSolver — connects component controls to solver engine.
 * Recomputes on every parameter/option change with <500ms target.
 */
import { useState, useMemo, useCallback, useDeferredValue, useEffect, useRef } from 'react';
import { circuits } from '@/circuits';
import { SolverOutput, SweepResult } from '@/types/circuit';

export function useCircuitSolver(initialCircuitId = 'bjt_voltage_divider_ce') {
  // Read initial state from URL if present
  const queryParams = new URLSearchParams(window.location.search);
  const encodedState = queryParams.get('state');

  let initialParsedState: { circuitId?: string, params?: Record<string, number>, options?: Record<string, boolean> } | null = null;
  if (encodedState) {
    try {
      initialParsedState = JSON.parse(atob(encodedState));
    } catch (e) {
      console.error("Failed to parse state from URL");
    }
  }

  const [circuitId, setCircuitId] = useState(initialParsedState?.circuitId || initialCircuitId);
  const entry = circuits[circuitId] || circuits['bjt_voltage_divider_ce'];
  const template = entry.template;
  const workerRef = useRef<Worker | null>(null);
  const msgIdCounter = useRef(0);

  // Initialize params from template defaults or URL
  const [params, setParams] = useState<Record<string, number>>(() => {
    if (initialParsedState?.params) return initialParsedState.params;
    const p: Record<string, number> = {};
    template.components.forEach(c => { p[c.id] = c.value; });
    return p;
  });

  const [options, setOptions] = useState<Record<string, boolean>>(() => {
    if (initialParsedState?.options) return initialParsedState.options;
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

  const [output, setOutput] = useState<SolverOutput>(() => entry.solver(params, options));
  const [isCalculating, setIsCalculating] = useState(false);

  const deferredParams = useDeferredValue(params);
  const deferredOptions = useDeferredValue(options);

  // Initialize Web Worker
  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/solver.worker.ts', import.meta.url), { type: 'module' });

    workerRef.current.onmessage = (e) => {
      const { id, result, error } = e.data;

      // Ignore stale messages
      if (id < msgIdCounter.current - 1) return;

      if (error) {
        console.error('Solver worker error:', error);
      } else if (result) {
        setOutput(result);
        setIsCalculating(false);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // Dispatch work to Web Worker when inputs change
  useEffect(() => {
    if (!workerRef.current) return;

    setIsCalculating(true);
    const msgId = msgIdCounter.current++;

    workerRef.current.postMessage({
      id: msgId,
      circuitId,
      params: deferredParams,
      options: deferredOptions
    });
  }, [circuitId, deferredParams, deferredOptions]);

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
    isCalculating,
    switchCircuit,
    updateParam,
    toggleOption,
    runSweep,
  };
}
