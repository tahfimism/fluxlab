
import { Edge, Node } from '@xyflow/react';

const wireStyle = { stroke: '#E0E0E0', strokeWidth: 2 };
const animatedWireStyle = { ...wireStyle, strokeDasharray: '5,5' };

export const bjtFixedBiasSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `RB = ${params.RB}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 195, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 195, y: 100 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', type: 'step', style: wireStyle },
  ];
  return { nodes, edges };
};

export const bjtEmitterBiasSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `RB = ${params.RB}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 185, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 185, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 195, y: 100 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'step', style: wireStyle },
  ];
  return { nodes, edges };
};

export const bjtCollectorFeedbackSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'RF', type: 'resistor', position: { x: 185, y: 150 }, data: { label: `RF = ${params.RF || params.RB}k` } }, // horizontal
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 185, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 195, y: 100 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RC-RF', source: 'RC', target: 'RF', targetHandle: 'source', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-RF-B', source: 'RF', sourceHandle: 'target', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
  ];
  if (params.RE) {
    nodes.push({ id: 'RE', type: 'resistor', position: { x: 185, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } });
    edges.push({ id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle });
    edges.push({ id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'step', style: wireStyle });
  } else {
    edges.push({ id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', type: 'step', style: wireStyle });
  }
  return { nodes, edges };
};


export const bjtCeSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'R1', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `R1 = ${params.R1}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 85, y: 340 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 285, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 85, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 285, y: 450 }, data: {} },
    { id: 'gnd3', type: 'ground', position: { x: 195, y: 100 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'R1', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-R1-B', source: 'R1', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', target: 'R2', type: 'step', style: wireStyle },
    { id: 'e-R2-B', source: 'R2', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-gnd', source: 'R2', target: 'gnd1', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd2', type: 'step', style: wireStyle },
  ];

  return { nodes, edges };
};

export const bjtCommonBaseSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vee', type: 'voltage_source', position: { x: 85, y: 450 }, data: { label: `VEE = ${params.VEE}V` } },
    { id: 'vcc', type: 'voltage_source', position: { x: 285, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'RE', type: 'resistor', position: { x: 85, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 140 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } }, // Note: BJT is drawn as CE, but we'll connect it as CB
    { id: 'gnd1', type: 'ground', position: { x: 185, y: 250 }, data: {} }, // Base grounded
    { id: 'gnd2', type: 'ground', position: { x: 295, y: 100 }, data: {} }, // VCC gnd
    { id: 'gnd3', type: 'ground', position: { x: 95, y: 380 }, data: {} }  // VEE gnd
  ];

  const edges: Edge[] = [
    { id: 'e-vee-RE', source: 'vee', target: 'RE', sourceHandle: 'top', targetHandle: 'bottom', type: 'step', style: wireStyle }, // VEE connected to RE bottom
    { id: 'e-vcc-RC', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RE-E', source: 'RE', target: 'Q1', sourceHandle: 'top', targetHandle: 'E', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-B-gnd', source: 'Q1', sourceHandle: 'B', target: 'gnd1', type: 'step', style: wireStyle },
  ];
  return { nodes, edges };
};

export const bjtEmitterFollowerSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC || params.VEE}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `RB = ${params.RB || params.R1}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 185, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 185, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 195, y: 100 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1_C', source: 'vcc', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'step', style: wireStyle },
  ];
  // if voltage divider emitter follower (has R2)
  if (params.R2) {
    nodes.push({ id: 'R2', type: 'resistor', position: { x: 85, y: 340 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } });
    nodes.push({ id: 'gnd3', type: 'ground', position: { x: 85, y: 450 }, data: {} });
    edges.push({ id: 'e-RB-R2', source: 'RB', target: 'R2', type: 'step', style: wireStyle });
    edges.push({ id: 'e-R2-gnd', source: 'R2', target: 'gnd3', type: 'step', style: wireStyle });
  }

  return { nodes, edges };
};


export const bjtDarlingtonSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 240, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 140 }, data: { label: `RB = ${params.RB}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 200 }, data: { label: 'Q1' } },
    { id: 'Q2', type: 'bjt', position: { x: 230, y: 280 }, data: { label: 'Q2' } },
    { id: 'RE', type: 'resistor', position: { x: 245, y: 380 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 245, y: 480 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 250, y: 100 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-RB', source: 'vcc', target: 'RB', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1', source: 'vcc', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q2', source: 'vcc', target: 'Q2', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-RB-Q1', source: 'RB', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1E-Q2B', source: 'Q1', sourceHandle: 'E', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q2E-RE', source: 'Q2', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'step', style: wireStyle },
  ];
  return { nodes, edges };
};

export const bjtCascodeSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 190, y: 30 }, data: { label: `VCC = ${params.VCC}V` } },
    { id: 'R1', type: 'resistor', position: { x: 85, y: 100 }, data: { label: `R1 = ${params.R1}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 85, y: 220 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } },
    { id: 'R3', type: 'resistor', position: { x: 85, y: 340 }, data: { label: `R3 = ${params.R3}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 285, y: 100 }, data: { label: `RC = ${params.RC}k`, direction: 'vertical' } },
    { id: 'Q2', type: 'bjt', position: { x: 170, y: 180 }, data: { label: 'Q2' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 280 }, data: { label: 'Q1' } },
    { id: 'RE', type: 'resistor', position: { x: 285, y: 380 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 85, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 285, y: 480 }, data: {} },
    { id: 'gnd3', type: 'ground', position: { x: 195, y: 80 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-R1', source: 'vcc', target: 'R1', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', target: 'R2', type: 'step', style: wireStyle },
    { id: 'e-R2-R3', source: 'R2', target: 'R3', type: 'step', style: wireStyle },
    { id: 'e-R3-gnd', source: 'R3', target: 'gnd1', type: 'step', style: wireStyle },
    { id: 'e-R1-R2-Q2B', source: 'R1', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-R3-Q1B', source: 'R2', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-RC-Q2C', source: 'RC', target: 'Q2', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-Q2E-Q1C', source: 'Q2', sourceHandle: 'E', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-Q1E-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'step', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd2', type: 'step', style: wireStyle },
  ];
  return { nodes, edges };
};


export const paramBoxSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  return {
    nodes: Object.entries(params ?? {}).map(([id, value], index) => ({
      id,
      position: { x: 50 + (index % 4) * 150, y: 50 + Math.floor(index / 4) * 100 },
      data: { label: `${id} = ${value}` },
      type: 'default',
      style: {
        background: '#1a1a1c',
        color: '#e0e0e0',
        border: '1px solid #FF3300',
        borderRadius: '4px',
        fontSize: '12px',
        fontFamily: 'monospace'
      }
    })),
    edges: []
  };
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

export const diodeCharacteristicsSchematic = (params: Record<string, number>) => {
  const nodes: Node[] = [
    { id: 'vsource', type: 'voltage_source', position: { x: 100, y: 150 }, data: { label: `V = ${params.V || 'var'}V` } },
    { id: 'resistor', type: 'resistor', position: { x: 250, y: 50 }, data: { label: `R = ${params.R || 1}k` } },
    { id: 'diode', type: 'diode', position: { x: 400, y: 150 }, data: { label: 'D1', direction: 'vertical' } },
    { id: 'gnd', type: 'ground', position: { x: 250, y: 300 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vsource-resistor', source: 'vsource', target: 'resistor', targetHandle: 'source', type: 'step', style: wireStyle },
    { id: 'e-resistor-diode', source: 'resistor', sourceHandle: 'target', target: 'diode', targetHandle: 'anode', type: 'step', style: wireStyle },
    { id: 'e-diode-gnd', source: 'diode', sourceHandle: 'cathode', target: 'gnd', type: 'step', style: wireStyle },
    { id: 'e-vsource-gnd', source: 'vsource', target: 'gnd', type: 'step', style: wireStyle }
  ];
  return { nodes, edges };
};

export const bjtInputCharacteristicsSchematic = (params: Record<string, number>) => {
  const nodes: Node[] = [
    { id: 'vbb', type: 'voltage_source', position: { x: 100, y: 250 }, data: { label: `VBB = var` } },
    { id: 'rb', type: 'resistor', position: { x: 200, y: 150 }, data: { label: `RB` } },
    { id: 'q1', type: 'bjt', position: { x: 350, y: 250 }, data: { label: 'Q1' } },
    { id: 'vcc', type: 'voltage_source', position: { x: 600, y: 250 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'rc', type: 'resistor', position: { x: 500, y: 150 }, data: { label: `RC` } },
    { id: 'gnd', type: 'ground', position: { x: 350, y: 400 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vbb-rb', source: 'vbb', target: 'rb', targetHandle: 'source', type: 'step', style: wireStyle },
    { id: 'e-rb-b', source: 'rb', sourceHandle: 'target', target: 'q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-vcc-rc', source: 'vcc', target: 'rc', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-rc-c', source: 'rc', sourceHandle: 'source', target: 'q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-q1-gnd', source: 'q1', sourceHandle: 'E', target: 'gnd', type: 'step', style: wireStyle },
    { id: 'e-vbb-gnd', source: 'vbb', target: 'gnd', type: 'step', style: wireStyle },
    { id: 'e-vcc-gnd', source: 'vcc', target: 'gnd', type: 'step', style: wireStyle }
  ];
  return { nodes, edges };
};

export const bjtOutputCharacteristicsSchematic = (params: Record<string, number>) => {
  return bjtInputCharacteristicsSchematic(params);
};

export const getSchematicForCircuit = (circuitId: string, params: Record<string, number>) => {
  switch (circuitId) {
    case 'bjt_voltage_divider_ce':
    case 'bjt_voltage_divider_dc':
    case 'bjt_voltage_divider_bias':
      return bjtCeSchematic(params);

    case 'bjt_fixed_bias':
    case 'bjt_fixed_bias_dc':
      return bjtFixedBiasSchematic(params);

    case 'bjt_emitter_bias_dc':
    case 'bjt_emitter_feedback_bias':
      return bjtEmitterBiasSchematic(params);

    case 'bjt_collector_feedback_bias':
    case 'bjt_collector_feedback_dc':
      return bjtCollectorFeedbackSchematic(params);

    case 'bjt_common_base_dc':
      return bjtCommonBaseSchematic(params);

    case 'bjt_emitter_follower_dc':
    case 'emitter_follower':
      return bjtEmitterFollowerSchematic(params);

    case 'bjt_darlington_dc':
      return bjtDarlingtonSchematic(params);

    case 'bjt_cascode_dc':
      return bjtCascodeSchematic(params);

    case 'rc_low_pass':
      return rcLowPassSchematic(params);

    case 'bjt_input_characteristics':
      return bjtInputCharacteristicsSchematic(params);
    case 'bjt_output_characteristics':
      return bjtOutputCharacteristicsSchematic(params);
    case 'diode_characteristics':
      return diodeCharacteristicsSchematic(params);
    default:
      return paramBoxSchematic(params);
  }
};
