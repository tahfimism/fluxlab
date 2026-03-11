/**
 * useCircuitSolver — connects component controls to solver engine.
 * Recomputes on every parameter/option change with <500ms target.
 */

import React, { useState, useRef, useCallback, useMemo } from 'react';

import { circuits } from '@/circuits';
import { SolverOutput, SweepResult, MonteCarloResult } from '@/types/circuit';
import { snapToESeries, E24_VALUES } from '@/lib/eSeries';

export function useCircuitSolver(initialCircuitId = 'bjt_voltage_divider_ce') {

  // Hydrate state from URL if present
  const getHydratedState = () => {
    try {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const stateParam = urlParams.get('state');
        if (stateParam) {
          const decoded = atob(stateParam);
          const parsed = JSON.parse(decoded);
          if (parsed.circuitId && parsed.params && parsed.options) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.error('Failed to parse state from URL:', e);
    }
    return null;
  };

  const hydratedState = useMemo(() => getHydratedState(), []);

  const [circuitId, setCircuitId] = React.useState(hydratedState?.circuitId || initialCircuitId);

  const entry = circuits[circuitId] || circuits['bjt_voltage_divider_ce'];
  const template = entry.template;
  const workerRef = useRef<Worker | null>(null);
  const msgIdCounter = useRef(0);
  const [isCalculating, setIsCalculating] = useState(false);

  // Initialize params from template defaults
  const [params, setParams] = React.useState<Record<string, number>>(() => {
    if (hydratedState?.params) return hydratedState.params;
    const p: Record<string, number> = {};
    template.components.forEach(c => { p[c.id] = c.value; });
    return p;
  });

  const [options, setOptions] = React.useState<Record<string, boolean>>(() => {
    if (hydratedState?.options) return hydratedState.options;
    const o: Record<string, boolean> = {};
    template.components.filter(c => c.optional).forEach(c => { o[c.id] = c.enabled !== false; });
    return o;
  });

  const [lastChanged, setLastChanged] = React.useState<string | null>(null);
  const [lastDirection, setLastDirection] = React.useState<'increase' | 'decrease' | null>(null);

  const [useESeries, setUseESeries] = React.useState(false);

  const switchCircuit = React.useCallback((id: string) => {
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
    setLastDirection(null);
  }, []);

  const updateParam = React.useCallback((id: string, value: number) => {
    setParams(prev => {
      let finalValue = value;
      if (useESeries) {
        const comp = template.components.find(c => c.id === id);
        if (comp && (comp.type === 'resistor' || comp.type === 'capacitor')) {
          finalValue = snapToESeries(value, E24_VALUES);
        }
      }

      const oldVal = prev[id] || 0;
      if (finalValue > oldVal) setLastDirection('increase');
      else if (finalValue < oldVal) setLastDirection('decrease');
      return { ...prev, [id]: finalValue };
    });
    setLastChanged(id);
  }, [useESeries, template]);

  React.useEffect(() => {
    if (useESeries) {
      setParams(prev => {
        const next = { ...prev };
        let changed = false;
        template.components.forEach(comp => {
          if (comp.type === 'resistor' || comp.type === 'capacitor') {
            const snapped = snapToESeries(prev[comp.id], E24_VALUES);
            if (snapped !== prev[comp.id]) {
              next[comp.id] = snapped;
              changed = true;
            }
          }
        });
        return changed ? next : prev;
      });
    }
  }, [useESeries, template]);

  const toggleOption = React.useCallback((id: string) => {
    setOptions(prev => ({ ...prev, [id]: !prev[id] }));
    setLastChanged(id);
    setLastDirection(null);
  }, []);


  const [output, setOutput] = React.useState<SolverOutput>(() => entry.solver(params, options));

  // Initialize Worker
  React.useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/solver.worker.ts', import.meta.url), {
      type: 'module',
    });

    workerRef.current.onmessage = (e) => {
      const { id, result, error } = e.data;
      if (error) {
        console.error('Worker error:', error);
      } else if (id === msgIdCounter.current) {
        // Only accept the latest result
        setOutput(result);
        setIsCalculating(false);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // Dispatch work to worker when inputs change
  React.useEffect(() => {
    if (!workerRef.current) return;

    setIsCalculating(true);
    msgIdCounter.current += 1;

    workerRef.current.postMessage({
      id: msgIdCounter.current,
      circuitId,
      params,
      options,
    });
  }, [circuitId, params, options]);


  // Sweep function
  const runSweep = React.useCallback((sweepParam: string, min: number, max: number, steps: number, metricPath: string): SweepResult => {
    const results: SweepResult['results'] = [];
    const values: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const val = min + (max - min) * i / steps;
      values.push(val);
      const sweepParams = { ...params, [sweepParam]: val };
      const r = entry.solver(sweepParams, options);

      // Extract metric value using the safe path string (e.g. 'small_signal.Av_midband')
      let metric_value: number | undefined;
      try {
        const parts = metricPath.split('.');
        // @ts-ignore
        metric_value = parts.reduce((acc, part) => acc && acc[part], r);
      } catch (e) {
        console.error("Failed to extract metric", metricPath, e);
      }

      results.push({
        value: val,
        metric_value: typeof metric_value === 'number' ? metric_value : undefined,
      });
    }
    return { parameter: sweepParam, metric: metricPath, values, results };
  }, [entry, params, options]);

  // Monte Carlo function
  const runMonteCarlo = React.useCallback((tolerance: number, iterations: number, metricPath: string): MonteCarloResult => {
    const results: MonteCarloResult['results'] = [];

    for (let i = 0; i < iterations; i++) {
      const mcParams = { ...params };
      // Apply tolerance to all resistors and capacitors
      template.components.forEach(c => {
        if (c.type === 'resistor' || c.type === 'capacitor') {
          const variance = 1 + (Math.random() * 2 - 1) * (tolerance / 100);
          mcParams[c.id] = mcParams[c.id] * variance;
        }
      });

      const r = entry.solver(mcParams, options);
      let metric_value: number | undefined;
      try {
        const parts = metricPath.split('.');
        // @ts-ignore
        metric_value = parts.reduce((acc, part) => acc && acc[part], r);
      } catch (e) {}

      results.push({
        iteration: i,
        metric_value: typeof metric_value === 'number' ? metric_value : undefined,
      });
    }

    return { metric: metricPath, tolerance, iterations, results };
  }, [entry, params, options, template]);

  return {
    circuitId,
    template: entry.template,
    params,
    options,
    output,
    lastChanged,
    lastDirection,
    isCalculating,
    switchCircuit,
    updateParam,
    toggleOption,
    runSweep,
    runMonteCarlo,
    useESeries,
    setUseESeries,
  };
}
