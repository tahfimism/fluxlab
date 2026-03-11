import { Edge, Node } from '@xyflow/react';

// Common edge styling
const wireStyle = { stroke: '#E0E0E0', strokeWidth: 2 };
const animatedWireStyle = { ...wireStyle, strokeDasharray: '5,5' };

export const bjtCeSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    // VCC
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },

    // R1, R2, RC, RE (now vertical)
    { id: 'R1', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `R1 = ${params.R1}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 85, y: 340 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 285, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },

    // BJT
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },

    // Grounds
    { id: 'gnd1', type: 'ground', position: { x: 85, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 285, y: 450 }, data: {} },
    { id: 'gnd3', type: 'ground', position: { x: 195, y: 100 }, data: {} } // For VCC return
  ];

  const edges: Edge[] = [
    // VCC line (Top rail)
    { id: 'e-vcc-rail1', source: 'vcc', target: 'R1', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },

    // Bias Network
    { id: 'e-R1-B', source: 'R1', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', target: 'R2', type: 'step', style: wireStyle },
    { id: 'e-R2-B', source: 'R2', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-gnd', source: 'R2', target: 'gnd1', type: 'step', style: wireStyle },

    // Collector Network
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },

    // Emitter Network
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd2', type: 'step', style: wireStyle },
  ];

  return { nodes, edges };
};

export const rcLowPassSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'in', type: 'default', position: { x: 50, y: 150 }, data: { label: 'V_in' }, style: { width: 50, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
    { id: 'R', type: 'resistor', position: { x: 150, y: 150 }, data: { label: `R = ${params.R}k` } },
    { id: 'C', type: 'capacitor', position: { x: 285, y: 190 }, data: { label: `C = ${params.C}uF`, direction: 'vertical' } },
    { id: 'out', type: 'default', position: { x: 350, y: 150 }, data: { label: 'V_out' }, style: { width: 50, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
    { id: 'gnd', type: 'ground', position: { x: 280, y: 300 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-in-R', source: 'in', target: 'R', type: 'straight', style: wireStyle },
    { id: 'e-R-C', source: 'R', target: 'C', type: 'step', style: wireStyle },
    { id: 'e-R-out', source: 'R', target: 'out', type: 'step', style: wireStyle },
    { id: 'e-C-gnd', source: 'C', target: 'gnd', type: 'straight', style: wireStyle },
  ];

  return { nodes, edges };
};

export const getSchematicForCircuit = (circuitId: string, params: Record<string, number>) => {
  switch (circuitId) {
    case 'bjt_voltage_divider_ce':
      return bjtCeSchematic(params);
    case 'rc_low_pass':
      return rcLowPassSchematic(params);
    default:
      // Fallback: Just draw boxes for parameters if no explicit schematic exists
      return {
        nodes: Object.entries(params ?? {}).map(([id, value], index) => ({
          id,
          position: { x: 50 + (index % 4) * 150, y: 50 + Math.floor(index / 4) * 100 },
          data: { label: `${id} = ${value}` },
          type: 'default',
          style: {
            background: '#1a1a1c',
            color: '#e0e0e0',
            border: '1px dashed #FF3300',
            borderRadius: '4px',
            fontSize: '12px',
            fontFamily: 'monospace'
          }
        })),
        edges: []
      };
  }
};