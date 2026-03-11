import { circuits } from '../circuits';

self.onmessage = (e) => {
  const { id, circuitId, params, options } = e.data;
  const entry = circuits[circuitId];

  if (!entry) {
    self.postMessage({ id, error: 'Circuit not found' });
    return;
  }

  try {
    const start = performance.now();
    const result = entry.solver(params, options);
    const time = performance.now() - start;
    self.postMessage({ id, result, time });
  } catch (error: any) {
    self.postMessage({ id, error: error.message });
  }
};
