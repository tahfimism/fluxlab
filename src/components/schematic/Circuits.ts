
import { Edge, Node } from '@xyflow/react';

const wireStyle = { stroke: '#E0E0E0', strokeWidth: 2 };
const animatedWireStyle = { ...wireStyle, strokeDasharray: '5,5' };

export const bjtFixedBiasSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 200, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'RB', type: 'resistor', position: { x: 80, y: 265 }, data: { label: `RB = ${params.RB || 'var'}k` } }, // horizontal
    { id: 'RC', type: 'resistor', position: { x: 215, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 215, y: 350 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 140 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 140 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 140 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 350 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle }, // Note: AC source target is top
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );

    // Adjust existing RB connection to go to B instead of Q1 directly, let C1-B handle the junction
    // Actually, RB goes to base. In our current edges:
    // { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    // C1 also goes to base. This is fine.
  }

  return { nodes, edges };
};

export const bjtEmitterBiasSchematic = (params: Record<string, number>, isAc: boolean = false, isBypassed: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 200, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'RB', type: 'resistor', position: { x: 80, y: 265 }, data: { label: `RB = ${params.RB || 'var'}k` } }, // horizontal
    { id: 'RC', type: 'resistor', position: { x: 215, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 215, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 215, y: 450 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 140 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 140 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 140 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 350 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );

    if (isBypassed) {
      nodes.push(
        { id: 'CE', type: 'capacitor', position: { x: 280, y: 340 }, data: { label: `CE`, direction: 'vertical' } },
        { id: 'gnd_ce', type: 'ground', position: { x: 280, y: 450 }, data: {} }
      );
      edges.push(
        { id: 'e-Q1-CE', source: 'Q1', sourceHandle: 'E', target: 'CE', targetHandle: 'target', type: 'step', style: wireStyle },
        { id: 'e-CE-gnd', source: 'CE', sourceHandle: 'source', target: 'gnd_ce', type: 'straight', style: wireStyle }
      );
    }
  }

  return { nodes, edges };
};

export const bjtCollectorFeedbackSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 200, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'RC', type: 'resistor', position: { x: 215, y: 120 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'RF', type: 'resistor', position: { x: 100, y: 200 }, data: { label: `RF = ${params.RF || params.RB}k` } }, // horizontal
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 215, y: 450 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-RC-RF', source: 'RC', sourceHandle: 'source', target: 'RF', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-RF-B', source: 'RF', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
  ];
  if (params.RE) {
    nodes.push({ id: 'RE', type: 'resistor', position: { x: 215, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } });
    edges.push({ id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', type: 'straight', style: wireStyle });
    edges.push({ id: 'e-RE-gnd', source: 'RE', target: 'gnd1', type: 'straight', style: wireStyle });
  } else {
    edges.push({ id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', type: 'straight', style: wireStyle });
  }

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 120 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 120 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 120 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 350 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};


export const bjtCeSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 150, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'R1', type: 'resistor', position: { x: 100, y: 140 }, data: { label: `R1 = ${params.R1}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 215, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 215, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 100, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 215, y: 450 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'R1', type: 'step', style: wireStyle },
    { id: 'e-vcc-rail2', source: 'vcc', target: 'RC', type: 'step', style: wireStyle },
    { id: 'e-R1-B', source: 'R1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2-gnd', source: 'R2', sourceHandle: 'source', target: 'gnd1', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd2', type: 'straight', style: wireStyle },
  ];


  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 140 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 140 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 140 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'CE', type: 'capacitor', position: { x: 280, y: 340 }, data: { label: `CE`, direction: 'vertical' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 350 }, data: {} },
      { id: 'gnd_ce', type: 'ground', position: { x: 280, y: 450 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle },
      { id: 'e-Q1-CE', source: 'Q1', sourceHandle: 'E', target: 'CE', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-CE-gnd', source: 'CE', sourceHandle: 'source', target: 'gnd_ce', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

export const bjtCommonBaseSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vee', type: 'voltage_source', position: { x: 100, y: 450 }, data: { label: `VEE = ${params.VEE}V` } },
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'RE', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 215, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 100, y: 250 }, data: {} }, // Base grounded
  ];

  const edges: Edge[] = [
    { id: 'e-vee-RE', source: 'vee', target: 'RE', targetHandle: 'target', type: 'step', style: wireStyle }, // VEE top to RE top
    { id: 'e-vcc-RC', source: 'vcc', target: 'RC', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-RE-E', source: 'RE', sourceHandle: 'source', target: 'Q1', targetHandle: 'E', type: 'step', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-B-gnd', source: 'Q1', sourceHandle: 'B', target: 'gnd1', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 340 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 340 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 140 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 140 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 140 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 450 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 350 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-E', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'E', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

export const bjtEmitterFollowerSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 200, y: 30 }, data: { label: `VCC = ${params.VCC || params.VEE}V` } },
    { id: 'RB', type: 'resistor', position: { x: 100, y: 140 }, data: { label: `RB = ${params.RB || params.R1}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 215, y: 340 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 250 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 215, y: 450 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-rail1', source: 'vcc', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1_C', source: 'vcc', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', type: 'straight', style: wireStyle },
  ];
  // if voltage divider emitter follower (has R2)
  if (params.R2) {
    nodes.push({ id: 'R2', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } });
    nodes.push({ id: 'gnd3', type: 'ground', position: { x: 100, y: 450 }, data: {} });
    edges.push({ id: 'e-RB-R2', source: 'RB', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle });
    edges.push({ id: 'e-R2-gnd', source: 'R2', sourceHandle: 'source', target: 'gnd3', type: 'straight', style: wireStyle });
  }


  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 340 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 340 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 340 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 450 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-E-C2', source: 'Q1', sourceHandle: 'E', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};


export const bjtDarlingtonSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 240, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 215 }, data: { label: `RB = ${params.RB || 'var'}k` } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 200 }, data: { label: 'Q1' } },
    { id: 'Q2', type: 'bjt', position: { x: 230, y: 280 }, data: { label: 'Q2' } },
    { id: 'RE', type: 'resistor', position: { x: 245, y: 380 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 245, y: 480 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-RB', source: 'vcc', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1', source: 'vcc', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q2', source: 'vcc', target: 'Q2', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-RB-Q1', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-Q1E-Q2B', source: 'Q1', sourceHandle: 'E', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q2E-RE', source: 'Q2', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: 10, y: 200 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 80, y: 200 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 380 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 400, y: 380 }, data: { label: `RL = ${params.RL || 10}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 450, y: 380 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },
      { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 400, y: 480 }, data: {} }
    );
    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-E-C2', source: 'Q2', sourceHandle: 'E', target: 'C2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

export const bjtCascodeSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 200, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'R1', type: 'resistor', position: { x: 100, y: 100 }, data: { label: `R1 = ${params.R1}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 100, y: 220 }, data: { label: `R2 = ${params.R2}k`, direction: 'vertical' } },
    { id: 'R3', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `R3 = ${params.R3}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 215, y: 100 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'Q2', type: 'bjt', position: { x: 200, y: 180 }, data: { label: 'Q2' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 280 }, data: { label: 'Q1' } },
    { id: 'RE', type: 'resistor', position: { x: 215, y: 380 }, data: { label: `RE = ${params.RE}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 100, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 215, y: 480 }, data: {} },
  ];
  const edges: Edge[] = [
    { id: 'e-vcc-R1', source: 'vcc', target: 'R1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC', source: 'vcc', target: 'RC', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2-R3', source: 'R2', sourceHandle: 'source', target: 'R3', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R3-gnd', source: 'R3', sourceHandle: 'source', target: 'gnd1', type: 'straight', style: wireStyle },
    { id: 'e-R1-R2-Q2B', source: 'R1', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-R3-Q1B', source: 'R2', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-RC-Q2C', source: 'RC', sourceHandle: 'source', target: 'Q2', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q2E-Q1C', source: 'Q2', sourceHandle: 'E', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1E-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd2', type: 'straight', style: wireStyle },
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
    { id: 'gnd', type: 'ground', position: { x: 285, y: 300 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-in-R', source: 'in', target: 'R', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R-C', source: 'R', sourceHandle: 'source', target: 'C', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-R-out', source: 'R', sourceHandle: 'source', target: 'out', type: 'step', style: wireStyle },
    { id: 'e-C-gnd', source: 'C', sourceHandle: 'source', target: 'gnd', type: 'straight', style: wireStyle },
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
    { id: 'e-vsource-resistor', source: 'vsource', target: 'resistor', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-resistor-diode', source: 'resistor', sourceHandle: 'source', target: 'diode', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-diode-gnd', source: 'diode', sourceHandle: 'source', target: 'gnd', type: 'step', style: wireStyle },
    { id: 'e-vsource-gnd', source: 'vsource', sourceHandle: 'source', target: 'gnd', type: 'step', style: wireStyle }
  ];
  return { nodes, edges };
};

export const bjtInputCharacteristicsSchematic = (params: Record<string, number>) => {
  const nodes: Node[] = [
    { id: 'vbb', type: 'voltage_source', position: { x: 100, y: 250 }, data: { label: `VBB = var` } },
    { id: 'rb', type: 'resistor', position: { x: 200, y: 265 }, data: { label: `RB` } },
    { id: 'q1', type: 'bjt', position: { x: 350, y: 250 }, data: { label: 'Q1' } },
    { id: 'vcc', type: 'voltage_source', position: { x: 600, y: 250 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'rc', type: 'resistor', position: { x: 365, y: 150 }, data: { label: `RC`, direction: 'vertical' } },
    { id: 'gnd', type: 'ground', position: { x: 365, y: 400 }, data: {} },
    { id: 'gnd_vbb', type: 'ground', position: { x: 100, y: 400 }, data: {} },
    { id: 'gnd_vcc', type: 'ground', position: { x: 600, y: 400 }, data: {} }
  ];
  const edges: Edge[] = [
    { id: 'e-vbb-rb', source: 'vbb', target: 'rb', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-rb-b', source: 'rb', sourceHandle: 'source', target: 'q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-vcc-rc', source: 'vcc', target: 'rc', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-rc-c', source: 'rc', sourceHandle: 'source', target: 'q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-q1-gnd', source: 'q1', sourceHandle: 'E', target: 'gnd', type: 'straight', style: wireStyle },
    { id: 'e-vbb-gnd', source: 'vbb', sourceHandle: 'source', target: 'gnd_vbb', type: 'straight', style: wireStyle },
    { id: 'e-vcc-gnd', source: 'vcc', sourceHandle: 'source', target: 'gnd_vcc', type: 'straight', style: wireStyle }
  ];
  return { nodes, edges };
};


export const bjtCascadedSystemSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 250, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'vi', type: 'ac_source', position: { x: 10, y: 250 }, data: { label: `Vi` } },
    { id: 'C1', type: 'capacitor', position: { x: 80, y: 250 }, data: { label: `C1` } },

    // Stage 1
    { id: 'R1_1', type: 'resistor', position: { x: 100, y: 140 }, data: { label: `R1 = ${params.R1 || params.RB || 'var'}k`, direction: 'vertical' } },
    { id: 'R2_1', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `R2 = ${params.R2 || params.RB || 'var'}k`, direction: 'vertical' } },
    { id: 'RC_1', type: 'resistor', position: { x: 200, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'RE_1', type: 'resistor', position: { x: 200, y: 340 }, data: { label: `RE = ${params.RE || 'var'}k`, direction: 'vertical' } },
    { id: 'CE_1', type: 'capacitor', position: { x: 250, y: 340 }, data: { label: `CE_1`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 185, y: 250 }, data: { label: 'Q1' } },

    { id: 'C2', type: 'capacitor', position: { x: 300, y: 250 }, data: { label: `C2` } },

    // Stage 2
    { id: 'R1_2', type: 'resistor', position: { x: 400, y: 140 }, data: { label: `R1 = ${params.R1 || params.RB || 'var'}k`, direction: 'vertical' } },
    { id: 'R2_2', type: 'resistor', position: { x: 400, y: 340 }, data: { label: `R2 = ${params.R2 || params.RB || 'var'}k`, direction: 'vertical' } },
    { id: 'RC_2', type: 'resistor', position: { x: 500, y: 140 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },
    { id: 'RE_2', type: 'resistor', position: { x: 500, y: 340 }, data: { label: `RE = ${params.RE || 'var'}k`, direction: 'vertical' } },
    { id: 'CE_2', type: 'capacitor', position: { x: 550, y: 340 }, data: { label: `CE_2`, direction: 'vertical' } },
    { id: 'Q2', type: 'bjt', position: { x: 485, y: 250 }, data: { label: 'Q2' } },

    { id: 'C3', type: 'capacitor', position: { x: 600, y: 140 }, data: { label: `C3` } },
    { id: 'RL', type: 'resistor', position: { x: 700, y: 140 }, data: { label: `RL = ${params.RL || 'var'}k`, direction: 'vertical' } },
    { id: 'vo', type: 'default', position: { x: 750, y: 140 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },

    // Grounds
    { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
    { id: 'gnd1', type: 'ground', position: { x: 100, y: 450 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 200, y: 450 }, data: {} },
    { id: 'gnd3', type: 'ground', position: { x: 250, y: 450 }, data: {} },
    { id: 'gnd4', type: 'ground', position: { x: 400, y: 450 }, data: {} },
    { id: 'gnd5', type: 'ground', position: { x: 500, y: 450 }, data: {} },
    { id: 'gnd6', type: 'ground', position: { x: 550, y: 450 }, data: {} },
    { id: 'gnd_rl', type: 'ground', position: { x: 700, y: 350 }, data: {} }
  ];

  const edges: Edge[] = [
    // VCC connections
    { id: 'e-vcc-R1_1', source: 'vcc', target: 'R1_1', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC_1', source: 'vcc', target: 'RC_1', type: 'step', style: wireStyle },
    { id: 'e-vcc-R1_2', source: 'vcc', target: 'R1_2', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC_2', source: 'vcc', target: 'RC_2', type: 'step', style: wireStyle },

    // Input to Stage 1
    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },
    { id: 'e-C1-B1', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },

    // Stage 1 wiring
    { id: 'e-R1_1-B1', source: 'R1_1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1_1-R2_1', source: 'R1_1', sourceHandle: 'source', target: 'R2_1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2_1-gnd', source: 'R2_1', sourceHandle: 'source', target: 'gnd1', type: 'straight', style: wireStyle },
    { id: 'e-RC_1-C1', source: 'RC_1', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE_1', source: 'Q1', sourceHandle: 'E', target: 'RE_1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE_1-gnd', source: 'RE_1', sourceHandle: 'source', target: 'gnd2', type: 'straight', style: wireStyle },
    { id: 'e-Q1-CE_1', source: 'Q1', sourceHandle: 'E', target: 'CE_1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-CE_1-gnd', source: 'CE_1', sourceHandle: 'source', target: 'gnd3', type: 'straight', style: wireStyle },

    // Stage 1 to Stage 2 coupling
    { id: 'e-C1-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-B2', source: 'C2', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'straight', style: wireStyle },

    // Stage 2 wiring
    { id: 'e-R1_2-B2', source: 'R1_2', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1_2-R2_2', source: 'R1_2', sourceHandle: 'source', target: 'R2_2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2_2-gnd', source: 'R2_2', sourceHandle: 'source', target: 'gnd4', type: 'straight', style: wireStyle },
    { id: 'e-RC_2-C2', source: 'RC_2', sourceHandle: 'source', target: 'Q2', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q2-RE_2', source: 'Q2', sourceHandle: 'E', target: 'RE_2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE_2-gnd', source: 'RE_2', sourceHandle: 'source', target: 'gnd5', type: 'straight', style: wireStyle },
    { id: 'e-Q2-CE_2', source: 'Q2', sourceHandle: 'E', target: 'CE_2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-CE_2-gnd', source: 'CE_2', sourceHandle: 'source', target: 'gnd6', type: 'straight', style: wireStyle },

    // Stage 2 to Output
    { id: 'e-C2-C3', source: 'Q2', sourceHandle: 'C', target: 'C3', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C3-RL', source: 'C3', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C3-vo', source: 'C3', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
    { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
  ];

  return { nodes, edges };
};

export const bjtFeedbackPairSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 250, y: 30 }, data: { label: `VCC = ${params.VCC || 'var'}V` } },
    { id: 'vi', type: 'ac_source', position: { x: 10, y: 200 }, data: { label: `Vi` } },
    { id: 'C1', type: 'capacitor', position: { x: 80, y: 200 }, data: { label: `C1` } },
    { id: 'RB', type: 'resistor', position: { x: 100, y: 215 }, data: { label: `RB = ${params.RB || 'var'}k` } },

    { id: 'Q1', type: 'bjt', position: { x: 180, y: 200 }, data: { label: 'Q1 (npn)' } },
    { id: 'RC1', type: 'resistor', position: { x: 180, y: 120 }, data: { label: `RC1`, direction: 'vertical' } }, // Optional collector resistor for Q1

    { id: 'Q2', type: 'bjt', position: { x: 300, y: 120 }, data: { label: 'Q2 (pnp)' } },
    { id: 'RC', type: 'resistor', position: { x: 300, y: 250 }, data: { label: `RC = ${params.RC || 'var'}k`, direction: 'vertical' } },

    { id: 'C2', type: 'capacitor', position: { x: 400, y: 250 }, data: { label: `C2` } },
    { id: 'RL', type: 'resistor', position: { x: 500, y: 250 }, data: { label: `RL = ${params.RL || 'var'}k`, direction: 'vertical' } },
    { id: 'vo', type: 'default', position: { x: 550, y: 250 }, data: { label: `Vo` }, style: { width: 40, background: '#1a1a1c', color: '#E0E0E0', borderColor: '#666' } },

    // Grounds
    { id: 'gnd_vi', type: 'ground', position: { x: 10, y: 350 }, data: {} },
    { id: 'gnd1', type: 'ground', position: { x: 100, y: 350 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 300, y: 350 }, data: {} },
    { id: 'gnd_rl', type: 'ground', position: { x: 500, y: 350 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-Q2E', source: 'vcc', target: 'Q2', targetHandle: 'E', type: 'step', style: wireStyle },

    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', type: 'straight', style: wireStyle },

    { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },

    { id: 'e-RC1-Q1C', source: 'RC1', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-vcc-RC1', source: 'vcc', target: 'RC1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle }, // Bias resistor

    // Feedback pair connections:
    // Q1 Collector to Q2 Base
    { id: 'e-Q1C-Q2B', source: 'Q1', sourceHandle: 'C', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },

    // Q1 Emitter to Ground
    { id: 'e-Q1E-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', type: 'straight', style: wireStyle },

    // Q2 Collector to RC
    { id: 'e-Q2C-RC', source: 'Q2', sourceHandle: 'C', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-gnd', source: 'RC', sourceHandle: 'source', target: 'gnd2', type: 'straight', style: wireStyle },

    // Output from Q2 Collector
    { id: 'e-Q2C-C2', source: 'Q2', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', type: 'straight', style: wireStyle },
    { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', type: 'straight', style: wireStyle }
  ];

  return { nodes, edges };
};

export const bjtOutputCharacteristicsSchematic = (params: Record<string, number>) => {
  return bjtInputCharacteristicsSchematic(params);
};

export const getSchematicForCircuit = (circuitId: string, params: Record<string, number>) => {
  switch (circuitId) {

    case 'bjt_cascaded_reverse_design_av':
    case 'bjt_cascaded_system_ac':
      return bjtCascadedSystemSchematic(params);

    case 'bjt_feedback_pair_amplifier_ac':
      return bjtFeedbackPairSchematic(params);

    case 'bjt_ce_fixed_bias_amplifier_ac':
    case 'bjt_ce_fixed_bias_reverse_design_ac':
      return bjtFixedBiasSchematic(params, true);

    case 'bjt_ce_bypassed_emitter_bias_amplifier_ac':
      return bjtEmitterBiasSchematic(params, true, true);

    case 'bjt_ce_unbypassed_emitter_bias_amplifier_ac':
    case 'bjt_ce_unbypassed_ac':
    case 'bjt_ce_unbypassed_reverse_design_ac':
      return bjtEmitterBiasSchematic(params, true, false);

    case 'bjt_voltage_divider_ac':
    case 'bjt_ce_voltage_divider_amplifier_ac':
    case 'bjt_ce_voltage_divider_split_re_reverse_design_ac':
      return bjtCeSchematic(params, true);

    case 'bjt_collector_feedback_amplifier_ac':
    case 'bjt_collector_dc_feedback_amplifier_ac':
    case 'bjt_collector_feedback_reverse_design_ac':
      return bjtCollectorFeedbackSchematic(params, true);

    case 'bjt_common_base_amplifier_ac':
      return bjtCommonBaseSchematic(params, true);

    case 'bjt_emitter_follower_amplifier_ac':
    case 'bjt_emitter_follower_reverse_design_zi':
      return bjtEmitterFollowerSchematic(params, true);

    case 'bjt_darlington_amplifier_ac':
      return bjtDarlingtonSchematic(params, true);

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
