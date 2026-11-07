import { describe, it, expect } from 'vitest';
import { circuits } from '@/circuits';
import { getSchematicForCircuit } from '@/components/schematic/Circuits';

describe('Schematic Audit for All Circuits', () => {
  it('validates every circuit schematic nodes, edges, handles, and parameters', () => {
    const issues: string[] = [];

    // Valid handles per node type
    const validHandlesByType: Record<string, { source: string[]; target: string[] }> = {
      resistor: { source: ['target', 'source'], target: ['target', 'source'] },
      capacitor: { source: ['target', 'source'], target: ['target', 'source'] },
      voltage_source: { source: ['target', 'source'], target: ['target', 'source'] },
      ac_source: { source: ['target', 'source'], target: ['target', 'source'] },
      diode: { source: ['target', 'source'], target: ['target', 'source'] },
      ground: { source: ['target', 'source'], target: ['target', 'source'] },
      bjt: { source: ['B', 'C', 'E'], target: ['B', 'C', 'E'] },
      default: { source: ['target', 'source'], target: ['target', 'source'] },
      terminal: { source: ['target', 'source'], target: ['target', 'source'] },
    };

    Object.entries(circuits).forEach(([circuitId, entry]) => {
      const template = entry.template;
      // Build default params from template components
      const params: Record<string, number> = {};
      template.components?.forEach((c) => {
        if (c.value !== undefined) {
          params[c.id] = c.value;
        }
      });

      const schematic = getSchematicForCircuit(circuitId, params);

      if (!schematic || !schematic.nodes || schematic.nodes.length === 0) {
        issues.push(`[${circuitId}] Empty schematic returned!`);
        return;
      }

      // Check if it's the fallback paramBoxSchematic
      const isParamBox = schematic.nodes.every((n) => n.type === 'default' && !schematic.edges.length);
      if (isParamBox) {
        issues.push(`[${circuitId}] Uses fallback paramBoxSchematic instead of real schematic diagram!`);
      }

      const nodeMap = new Map<string, any>();
      schematic.nodes.forEach((n) => {
        if (!n.id) {
          issues.push(`[${circuitId}] Node missing id: ${JSON.stringify(n)}`);
        }
        nodeMap.set(n.id, n);

        // Check for undefined in labels
        const label = String(n.data?.label || '');
        if (label.includes('undefined') || label.includes('NaN')) {
          issues.push(`[${circuitId}] Node ${n.id} label has undefined/NaN: "${label}"`);
        }
      });

      // Check node collisions (identical position)
      for (let i = 0; i < schematic.nodes.length; i++) {
        for (let j = i + 1; j < schematic.nodes.length; j++) {
          const n1 = schematic.nodes[i];
          const n2 = schematic.nodes[j];
          if (n1.position.x === n2.position.x && n1.position.y === n2.position.y) {
            issues.push(`[${circuitId}] Node collision at (${n1.position.x}, ${n1.position.y}) between "${n1.id}" and "${n2.id}"`);
          }
        }
      }

      // Check edges & handles
      schematic.edges.forEach((e) => {
        const srcNode = nodeMap.get(e.source);
        const tgtNode = nodeMap.get(e.target);

        if (!srcNode) {
          issues.push(`[${circuitId}] Edge ${e.id} references missing source node: "${e.source}"`);
        } else if (e.sourceHandle) {
          const nodeType = srcNode.type || 'default';
          const validSources = validHandlesByType[nodeType]?.source;
          if (validSources && !validSources.includes(e.sourceHandle)) {
            issues.push(`[${circuitId}] Edge ${e.id} has invalid sourceHandle "${e.sourceHandle}" on node type "${nodeType}"`);
          }
        }

        if (!tgtNode) {
          issues.push(`[${circuitId}] Edge ${e.id} references missing target node: "${e.target}"`);
        } else if (e.targetHandle) {
          const nodeType = tgtNode.type || 'default';
          const validTargets = validHandlesByType[nodeType]?.target;
          if (validTargets && !validTargets.includes(e.targetHandle)) {
            issues.push(`[${circuitId}] Edge ${e.id} has invalid targetHandle "${e.targetHandle}" on node type "${nodeType}"`);
          }
        }
      });
    });

    console.log(`Audited ${Object.keys(circuits).length} circuits. Found ${issues.length} issues.`);
    if (issues.length > 0) {
      console.log('ISSUES FOUND:\n' + issues.join('\n'));
    }
    expect(issues).toEqual([]);
  });
});
