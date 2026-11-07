import { Edge, Node } from '@xyflow/react';

const wireStyle = { stroke: '#94a3b8', strokeWidth: 2 };
const terminalStyle = { width: 36, height: 28, background: '#1e293b', color: '#e2e8f0', borderColor: '#475569', borderRadius: '4px', fontSize: '11px', fontFamily: 'monospace', display: 'flex', alignItems: 'center', justifyContent: 'center' };

/** Helper to format numeric values cleanly, never outputting undefined or NaN */
const fmtVal = (val: number | undefined, fallback: string | number = 'var'): string => {
  if (val === undefined || val === null || isNaN(val)) return String(fallback);
  return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
};

// =============================================================================
// 1. BJT FIXED BIAS SCHEMATIC (DC & AC)
// =============================================================================
export const bjtFixedBiasSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 120 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 230 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 220, y: 330 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  if (!isAc) {
    // In DC: RB can be horizontal connecting from VCC rail to Base
    nodes.push(
      { id: 'RB', type: 'resistor', position: { x: 90, y: 245 }, data: { label: `RB = ${fmtVal(params.RB)}k` } }
    );
    edges.push(
      { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle }
    );
  } else {
    // In AC: RB is vertical from VCC rail to Base junction, leaving horizontal path clear for C1 and Vi
    nodes.push(
      { id: 'RB', type: 'resistor', position: { x: 90, y: 120 }, data: { label: `RB = ${fmtVal(params.RB)}k`, direction: 'vertical' } },
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 25, y: 245 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 200 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 200 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 200 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 310 }, data: {} }
    );

    edges.push(
      { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 2. BJT EMITTER BIAS SCHEMATIC (DC & AC, with optional bypass capacitor)
// =============================================================================
export const bjtEmitterBiasSchematic = (params: Record<string, number>, isAc: boolean = false, isBypassed: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 120 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 230 }, data: { label: 'Q1' } },
    { id: 'RE', type: 'resistor', position: { x: 220, y: 320 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 220, y: 430 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  if (!isAc) {
    nodes.push(
      { id: 'RB', type: 'resistor', position: { x: 90, y: 245 }, data: { label: `RB = ${fmtVal(params.RB)}k` } }
    );
    edges.push(
      { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle }
    );
  } else {
    nodes.push(
      { id: 'RB', type: 'resistor', position: { x: 90, y: 120 }, data: { label: `RB = ${fmtVal(params.RB)}k`, direction: 'vertical' } },
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 25, y: 245 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 200 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 200 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 200 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 310 }, data: {} }
    );

    edges.push(
      { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );

    if (isBypassed) {
      nodes.push(
        { id: 'CE', type: 'capacitor', position: { x: 290, y: 320 }, data: { label: `CE`, direction: 'vertical' } },
        { id: 'gnd_ce', type: 'ground', position: { x: 290, y: 430 }, data: {} }
      );
      edges.push(
        { id: 'e-Q1-CE', source: 'Q1', sourceHandle: 'E', target: 'CE', targetHandle: 'target', type: 'step', style: wireStyle },
        { id: 'e-CE-gnd', source: 'CE', sourceHandle: 'source', target: 'gnd_ce', targetHandle: 'target', type: 'straight', style: wireStyle }
      );
    }
  }

  return { nodes, edges };
};

// =============================================================================
// 3. BJT COLLECTOR FEEDBACK SCHEMATIC (DC & AC)
// =============================================================================
export const bjtCollectorFeedbackSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const rfVal = fmtVal(params.RF || params.RB, '100');
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 120 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'RF', type: 'resistor', position: { x: 90, y: 180 }, data: { label: `RF = ${rfVal}k` } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 230 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 220, y: 430 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    // Feedback path: from Collector line to RF left, then RF right to Base
    { id: 'e-C-RF', source: 'Q1', sourceHandle: 'C', target: 'RF', targetHandle: 'source', type: 'step', style: wireStyle },
    { id: 'e-RF-B', source: 'RF', sourceHandle: 'target', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
  ];

  if (params.RE) {
    nodes.push({ id: 'RE', type: 'resistor', position: { x: 220, y: 320 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } });
    edges.push(
      { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  } else {
    edges.push({ id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle });
  }

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 25, y: 245 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 200 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 200 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 200 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 310 }, data: {} }
    );

    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 4. BJT COMMON-EMITTER VOLTAGE DIVIDER SCHEMATIC (DC & AC)
// =============================================================================
export const bjtCeSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 160, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'R1', type: 'resistor', position: { x: 85, y: 120 }, data: { label: `R1 = ${fmtVal(params.R1)}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 85, y: 320 }, data: { label: `R2 = ${fmtVal(params.R2)}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 120 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'RE', type: 'resistor', position: { x: 220, y: 320 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 220 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 85, y: 430 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 220, y: 430 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-R1', source: 'vcc', sourceHandle: 'source', target: 'R1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R1-B', source: 'R1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-gnd', source: 'R2', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 20, y: 245 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 200 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 200 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 200 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'CE', type: 'capacitor', position: { x: 290, y: 320 }, data: { label: `CE`, direction: 'vertical' } },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 310 }, data: {} },
      { id: 'gnd_ce', type: 'ground', position: { x: 290, y: 430 }, data: {} }
    );

    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-Q1-CE', source: 'Q1', sourceHandle: 'E', target: 'CE', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-CE-gnd', source: 'CE', sourceHandle: 'source', target: 'gnd_ce', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 5. BJT COMMON-BASE SCHEMATIC (DC & AC)
// =============================================================================
export const bjtCommonBaseSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vee', type: 'voltage_source', position: { x: 100, y: 450 }, data: { label: `VEE = ${fmtVal(params.VEE, 2)}V` } },
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'RE', type: 'resistor', position: { x: 100, y: 340 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 120 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 230 }, data: { label: 'Q1' } },
    { id: 'gnd1', type: 'ground', position: { x: 130, y: 260 }, data: {} }, // Base grounded
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-B-gnd', source: 'Q1', sourceHandle: 'B', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-E', source: 'RE', sourceHandle: 'target', target: 'Q1', targetHandle: 'E', type: 'step', style: wireStyle },
    { id: 'e-vee-RE', source: 'vee', sourceHandle: 'target', target: 'RE', targetHandle: 'source', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 340 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 25, y: 345 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 200 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 200 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 200 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 430 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 310 }, data: {} }
    );

    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-E', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'E', type: 'step', style: wireStyle },
      { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 6. BJT EMITTER-FOLLOWER (COMMON-COLLECTOR) SCHEMATIC (DC & AC)
// =============================================================================
export const bjtEmitterFollowerSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const rbVal = fmtVal(params.RB || params.R1, '100');
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC || params.VEE)}V` } },
    { id: 'RB', type: 'resistor', position: { x: 85, y: 120 }, data: { label: `RB = ${rbVal}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 220 }, data: { label: 'Q1' } },
    { id: 'RE', type: 'resistor', position: { x: 220, y: 320 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 220, y: 430 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1_C', source: 'vcc', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  if (params.R2) {
    nodes.push(
      { id: 'R2', type: 'resistor', position: { x: 85, y: 320 }, data: { label: `R2 = ${fmtVal(params.R2)}k`, direction: 'vertical' } },
      { id: 'gnd2', type: 'ground', position: { x: 85, y: 430 }, data: {} }
    );
    edges.push(
      { id: 'e-RB-R2', source: 'RB', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-R2-gnd', source: 'R2', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 20, y: 245 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 300, y: 320 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 410, y: 320 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 470, y: 320 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 410, y: 430 }, data: {} }
    );

    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-E-C2', source: 'Q1', sourceHandle: 'E', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 7. BJT DARLINGTON PAIR SCHEMATIC (DC & AC)
// =============================================================================
export const bjtDarlingtonSchematic = (params: Record<string, number>, isAc: boolean = false): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 260, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'RB', type: 'resistor', position: { x: 80, y: 120 }, data: { label: `RB = ${fmtVal(params.RB)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 170, y: 190 }, data: { label: 'Q1' } },
    { id: 'Q2', type: 'bjt', position: { x: 240, y: 270 }, data: { label: 'Q2' } },
    { id: 'RE', type: 'resistor', position: { x: 260, y: 370 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 260, y: 470 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q1', source: 'vcc', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-vcc-Q2', source: 'vcc', sourceHandle: 'source', target: 'Q2', targetHandle: 'C', type: 'step', style: wireStyle },
    { id: 'e-RB-Q1', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1E-Q2B', source: 'Q1', sourceHandle: 'E', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q2E-RE', source: 'Q2', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  if (isAc) {
    nodes.push(
      { id: 'vi', type: 'ac_source', position: { x: -30, y: 210 }, data: { label: `Vi` } },
      { id: 'C1', type: 'capacitor', position: { x: 20, y: 215 }, data: { label: `C1` } },
      { id: 'C2', type: 'capacitor', position: { x: 330, y: 370 }, data: { label: `C2` } },
      { id: 'RL', type: 'resistor', position: { x: 440, y: 370 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
      { id: 'vo', type: 'default', position: { x: 500, y: 370 }, data: { label: `Vo` }, style: terminalStyle },
      { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 300 }, data: {} },
      { id: 'gnd_rl', type: 'ground', position: { x: 440, y: 470 }, data: {} }
    );

    edges.push(
      { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
      { id: 'e-E-C2', source: 'Q2', sourceHandle: 'E', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
      { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
      { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
    );
  }

  return { nodes, edges };
};

// =============================================================================
// 8. BJT CASCODE SCHEMATIC (DC & AC)
// =============================================================================
export const bjtCascodeSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 215, y: 20 }, data: { label: `VCC = ${fmtVal(params.VCC)}V` } },
    { id: 'R1', type: 'resistor', position: { x: 80, y: 80 }, data: { label: `R1 = ${fmtVal(params.R1)}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 80, y: 190 }, data: { label: `R2 = ${fmtVal(params.R2)}k`, direction: 'vertical' } },
    { id: 'R3', type: 'resistor', position: { x: 80, y: 300 }, data: { label: `R3 = ${fmtVal(params.R3)}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 80 }, data: { label: `RC = ${fmtVal(params.RC)}k`, direction: 'vertical' } },
    { id: 'Q2', type: 'bjt', position: { x: 200, y: 180 }, data: { label: 'Q2 (CB)' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 270 }, data: { label: 'Q1 (CE)' } },
    { id: 'RE', type: 'resistor', position: { x: 220, y: 360 }, data: { label: `RE = ${fmtVal(params.RE)}k`, direction: 'vertical' } },
    { id: 'gnd1', type: 'ground', position: { x: 80, y: 410 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 220, y: 460 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-R1', source: 'vcc', sourceHandle: 'source', target: 'R1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2-R3', source: 'R2', sourceHandle: 'source', target: 'R3', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R3-gnd', source: 'R3', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R1-R2-Q2B', source: 'R1', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-R3-Q1B', source: 'R2', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-RC-Q2C', source: 'RC', sourceHandle: 'source', target: 'Q2', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q2E-Q1C', source: 'Q2', sourceHandle: 'E', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1E-RE', source: 'Q1', sourceHandle: 'E', target: 'RE', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE-gnd', source: 'RE', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  return { nodes, edges };
};

// =============================================================================
// 9. BJT CASCADED TWO-STAGE SYSTEM SCHEMATIC
// =============================================================================
export const bjtCascadedSystemSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const rc1Val = fmtVal(params.RC_1 || params.RC, '3.3');
  const rc2Val = fmtVal(params.RC_2 || params.RC, '3.3');
  const r1_1Val = fmtVal(params.R1_1 || params.R1 || params.RB, '47');
  const r2_1Val = fmtVal(params.R2_1 || params.R2, '10');
  const r1_2Val = fmtVal(params.R1_2 || params.R1 || params.RB, '47');
  const r2_2Val = fmtVal(params.R2_2 || params.R2, '10');
  const re1Val = fmtVal(params.RE_1 || params.RE, '1');
  const re2Val = fmtVal(params.RE_2 || params.RE, '1');

  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 300, y: 20 }, data: { label: `VCC = ${fmtVal(params.VCC, 15)}V` } },
    { id: 'vi', type: 'ac_source', position: { x: -30, y: 240 }, data: { label: `Vi` } },
    { id: 'C1', type: 'capacitor', position: { x: 25, y: 245 }, data: { label: `C1` } },

    // Stage 1
    { id: 'R1_1', type: 'resistor', position: { x: 90, y: 110 }, data: { label: `R1 = ${r1_1Val}k`, direction: 'vertical' } },
    { id: 'R2_1', type: 'resistor', position: { x: 90, y: 310 }, data: { label: `R2 = ${r2_1Val}k`, direction: 'vertical' } },
    { id: 'RC_1', type: 'resistor', position: { x: 200, y: 110 }, data: { label: `RC1 = ${rc1Val}k`, direction: 'vertical' } },
    { id: 'RE_1', type: 'resistor', position: { x: 200, y: 310 }, data: { label: `RE1 = ${re1Val}k`, direction: 'vertical' } },
    { id: 'CE_1', type: 'capacitor', position: { x: 260, y: 310 }, data: { label: `CE1`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 180, y: 220 }, data: { label: 'Q1' } },

    // Inter-stage coupling capacitor
    { id: 'C2', type: 'capacitor', position: { x: 310, y: 220 }, data: { label: `C2` } },

    // Stage 2
    { id: 'R1_2', type: 'resistor', position: { x: 410, y: 110 }, data: { label: `R3 = ${r1_2Val}k`, direction: 'vertical' } },
    { id: 'R2_2', type: 'resistor', position: { x: 410, y: 310 }, data: { label: `R4 = ${r2_2Val}k`, direction: 'vertical' } },
    { id: 'RC_2', type: 'resistor', position: { x: 520, y: 110 }, data: { label: `RC2 = ${rc2Val}k`, direction: 'vertical' } },
    { id: 'RE_2', type: 'resistor', position: { x: 520, y: 310 }, data: { label: `RE2 = ${re2Val}k`, direction: 'vertical' } },
    { id: 'CE_2', type: 'capacitor', position: { x: 580, y: 310 }, data: { label: `CE2`, direction: 'vertical' } },
    { id: 'Q2', type: 'bjt', position: { x: 500, y: 220 }, data: { label: 'Q2' } },

    // Output Stage
    { id: 'C3', type: 'capacitor', position: { x: 630, y: 190 }, data: { label: `C3` } },
    { id: 'RL', type: 'resistor', position: { x: 730, y: 190 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
    { id: 'vo', type: 'default', position: { x: 790, y: 190 }, data: { label: `Vo` }, style: terminalStyle },

    // Grounds
    { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 330 }, data: {} },
    { id: 'gnd1', type: 'ground', position: { x: 90, y: 410 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 200, y: 410 }, data: {} },
    { id: 'gnd3', type: 'ground', position: { x: 260, y: 410 }, data: {} },
    { id: 'gnd4', type: 'ground', position: { x: 410, y: 410 }, data: {} },
    { id: 'gnd5', type: 'ground', position: { x: 520, y: 410 }, data: {} },
    { id: 'gnd6', type: 'ground', position: { x: 580, y: 410 }, data: {} },
    { id: 'gnd_rl', type: 'ground', position: { x: 730, y: 290 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-R1_1', source: 'vcc', sourceHandle: 'source', target: 'R1_1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC_1', source: 'vcc', sourceHandle: 'source', target: 'RC_1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-R1_2', source: 'vcc', sourceHandle: 'source', target: 'R1_2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC_2', source: 'vcc', sourceHandle: 'source', target: 'RC_2', targetHandle: 'target', type: 'step', style: wireStyle },

    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-C1-B1', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },

    { id: 'e-R1_1-B1', source: 'R1_1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1_1-R2_1', source: 'R1_1', sourceHandle: 'source', target: 'R2_1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2_1-gnd', source: 'R2_1', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC_1-C1', source: 'RC_1', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE_1', source: 'Q1', sourceHandle: 'E', target: 'RE_1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE_1-gnd', source: 'RE_1', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-Q1-CE_1', source: 'Q1', sourceHandle: 'E', target: 'CE_1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-CE_1-gnd', source: 'CE_1', sourceHandle: 'source', target: 'gnd3', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-C1-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-B2', source: 'C2', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'straight', style: wireStyle },

    { id: 'e-R1_2-B2', source: 'R1_2', sourceHandle: 'source', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R1_2-R2_2', source: 'R1_2', sourceHandle: 'source', target: 'R2_2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R2_2-gnd', source: 'R2_2', sourceHandle: 'source', target: 'gnd4', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC_2-C2', source: 'RC_2', sourceHandle: 'source', target: 'Q2', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q2-RE_2', source: 'Q2', sourceHandle: 'E', target: 'RE_2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE_2-gnd', source: 'RE_2', sourceHandle: 'source', target: 'gnd5', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-Q2-CE_2', source: 'Q2', sourceHandle: 'E', target: 'CE_2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-CE_2-gnd', source: 'CE_2', sourceHandle: 'source', target: 'gnd6', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-C2-C3', source: 'Q2', sourceHandle: 'C', target: 'C3', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C3-RL', source: 'C3', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C3-vo', source: 'C3', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
  ];

  return { nodes, edges };
};

// =============================================================================
// 10. BJT FEEDBACK PAIR SCHEMATIC
// =============================================================================
export const bjtFeedbackPairSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 260, y: 30 }, data: { label: `VCC = ${fmtVal(params.VCC, 12)}V` } },
    { id: 'vi', type: 'ac_source', position: { x: -30, y: 220 }, data: { label: `Vi` } },
    { id: 'C1', type: 'capacitor', position: { x: 25, y: 225 }, data: { label: `C1` } },
    { id: 'RB', type: 'resistor', position: { x: 90, y: 120 }, data: { label: `RB = ${fmtVal(params.RB, 100)}k`, direction: 'vertical' } },

    { id: 'Q1', type: 'bjt', position: { x: 180, y: 210 }, data: { label: 'Q1 (npn)' } },
    { id: 'RC1', type: 'resistor', position: { x: 180, y: 110 }, data: { label: `RC1`, direction: 'vertical' } },

    { id: 'Q2', type: 'bjt', position: { x: 300, y: 110 }, data: { label: 'Q2 (pnp)' } },
    { id: 'RC', type: 'resistor', position: { x: 300, y: 240 }, data: { label: `RC = ${fmtVal(params.RC, 2.2)}k`, direction: 'vertical' } },

    { id: 'C2', type: 'capacitor', position: { x: 400, y: 240 }, data: { label: `C2` } },
    { id: 'RL', type: 'resistor', position: { x: 500, y: 240 }, data: { label: `RL = ${fmtVal(params.RL, 10)}k`, direction: 'vertical' } },
    { id: 'vo', type: 'default', position: { x: 560, y: 240 }, data: { label: `Vo` }, style: terminalStyle },

    { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 310 }, data: {} },
    { id: 'gnd1', type: 'ground', position: { x: 180, y: 330 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 300, y: 350 }, data: {} },
    { id: 'gnd_rl', type: 'ground', position: { x: 500, y: 350 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-Q2E', source: 'vcc', sourceHandle: 'source', target: 'Q2', targetHandle: 'E', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC1', source: 'vcc', sourceHandle: 'source', target: 'RC1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RB', source: 'vcc', sourceHandle: 'source', target: 'RB', targetHandle: 'target', type: 'step', style: wireStyle },

    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-RB-B', source: 'RB', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },

    { id: 'e-RC1-Q1C', source: 'RC1', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1C-Q2B', source: 'Q1', sourceHandle: 'C', target: 'Q2', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-Q1E-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-Q2C-RC', source: 'Q2', sourceHandle: 'C', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-gnd', source: 'RC', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-Q2C-C2', source: 'Q2', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-RL', source: 'C2', sourceHandle: 'source', target: 'RL', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RL-gnd', source: 'RL', sourceHandle: 'source', target: 'gnd_rl', targetHandle: 'target', type: 'straight', style: wireStyle }
  ];

  return { nodes, edges };
};

// =============================================================================
// 11. BJT CE SPLIT-EMITTER REVERSE DESIGN SCHEMATIC
// (For bjt_ce_voltage_divider_split_re_reverse_design_ac)
// =============================================================================
export const bjtCeSplitReSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  // Synthesis calculations for display
  const vcc = params.VCC || 20;
  const icq = params.ICQ || 2;
  const ve = params.VE || 2;
  const rc = params.RC || 4.7;
  const avTarget = params.Av_target || 20;
  const beta = params.beta || 150;
  const vbe = params.VBE || 0.7;

  const reTot = ve / icq; // k
  const re_dyn = 0.026 / icq; // k
  const re1 = Math.max(0.01, (rc / avTarget) - re_dyn);
  const re2 = Math.max(0.01, reTot - re1);
  const r2 = 0.1 * beta * reTot;
  const vb = ve + vbe;
  const r1 = Math.max(1, (r2 * (vcc - vb)) / vb);

  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 160, y: 20 }, data: { label: `VCC = ${fmtVal(vcc)}V` } },
    { id: 'R1', type: 'resistor', position: { x: 85, y: 110 }, data: { label: `R1 = ${fmtVal(r1)}k`, direction: 'vertical' } },
    { id: 'R2', type: 'resistor', position: { x: 85, y: 310 }, data: { label: `R2 = ${fmtVal(r2)}k`, direction: 'vertical' } },
    { id: 'RC', type: 'resistor', position: { x: 220, y: 110 }, data: { label: `RC = ${fmtVal(rc)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 200, y: 210 }, data: { label: 'Q1' } },

    // Split emitter resistors: RE1 (unbypassed) in series with RE2 (bypassed)
    { id: 'RE1', type: 'resistor', position: { x: 220, y: 300 }, data: { label: `RE1 = ${fmtVal(re1)}k`, direction: 'vertical' } },
    { id: 'RE2', type: 'resistor', position: { x: 220, y: 410 }, data: { label: `RE2 = ${fmtVal(re2)}k`, direction: 'vertical' } },
    { id: 'CE', type: 'capacitor', position: { x: 290, y: 410 }, data: { label: `CE`, direction: 'vertical' } },

    { id: 'vi', type: 'ac_source', position: { x: -30, y: 230 }, data: { label: `Vi = ${fmtVal(params.Vi, 10)}mV` } },
    { id: 'C1', type: 'capacitor', position: { x: 20, y: 235 }, data: { label: `C1` } },
    { id: 'C2', type: 'capacitor', position: { x: 300, y: 190 }, data: { label: `C2` } },
    { id: 'vo', type: 'default', position: { x: 400, y: 190 }, data: { label: `Vo (|Av|=${fmtVal(avTarget)})` }, style: terminalStyle },

    { id: 'gnd_vi', type: 'ground', position: { x: -25, y: 320 }, data: {} },
    { id: 'gnd1', type: 'ground', position: { x: 85, y: 420 }, data: {} },
    { id: 'gnd2', type: 'ground', position: { x: 220, y: 510 }, data: {} },
    { id: 'gnd_ce', type: 'ground', position: { x: 290, y: 510 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-R1', source: 'vcc', sourceHandle: 'source', target: 'R1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-R1-R2', source: 'R1', sourceHandle: 'source', target: 'R2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R1-B', source: 'R1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },
    { id: 'e-R2-gnd', source: 'R2', sourceHandle: 'source', target: 'gnd1', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-RE1', source: 'Q1', sourceHandle: 'E', target: 'RE1', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE1-RE2', source: 'RE1', sourceHandle: 'source', target: 'RE2', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RE2-gnd', source: 'RE2', sourceHandle: 'source', target: 'gnd2', targetHandle: 'target', type: 'straight', style: wireStyle },

    // Bypass capacitor CE across RE2
    { id: 'e-RE1-CE', source: 'RE1', sourceHandle: 'source', target: 'CE', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-CE-gnd', source: 'CE', sourceHandle: 'source', target: 'gnd_ce', targetHandle: 'target', type: 'straight', style: wireStyle },

    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  return { nodes, edges };
};

// =============================================================================
// 12. BJT COLLECTOR DC FEEDBACK AMPLIFIER SCHEMATIC
// (For bjt_collector_dc_feedback_amplifier_ac with RF1, RF2 & C3 bypass to GND)
// =============================================================================
export const bjtCollectorDcFeedbackSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'vcc', type: 'voltage_source', position: { x: 240, y: 20 }, data: { label: `VCC = ${fmtVal(params.VCC, 12)}V` } },
    { id: 'RC', type: 'resistor', position: { x: 240, y: 110 }, data: { label: `RC = ${fmtVal(params.RC, 3.3)}k`, direction: 'vertical' } },
    { id: 'Q1', type: 'bjt', position: { x: 220, y: 230 }, data: { label: 'Q1' } },

    // Split feedback loop: RF1 (right) from Collector, C3 to GND, RF2 (left) to Base
    { id: 'RF1', type: 'resistor', position: { x: 140, y: 120 }, data: { label: `RF1 = ${fmtVal(params.RF1, 120)}k` } },
    { id: 'C3', type: 'capacitor', position: { x: 100, y: 180 }, data: { label: `C3 (bypass)`, direction: 'vertical' } },
    { id: 'RF2', type: 'resistor', position: { x: 40, y: 120 }, data: { label: `RF2 = ${fmtVal(params.RF2, 68)}k` } },

    { id: 'vi', type: 'ac_source', position: { x: -60, y: 240 }, data: { label: `Vi` } },
    { id: 'C1', type: 'capacitor', position: { x: -5, y: 245 }, data: { label: `C1` } },
    { id: 'C2', type: 'capacitor', position: { x: 330, y: 190 }, data: { label: `C2` } },
    { id: 'vo', type: 'default', position: { x: 420, y: 190 }, data: { label: `Vo` }, style: terminalStyle },

    { id: 'gnd_vi', type: 'ground', position: { x: -55, y: 330 }, data: {} },
    { id: 'gnd_c3', type: 'ground', position: { x: 100, y: 280 }, data: {} },
    { id: 'gnd_q1', type: 'ground', position: { x: 240, y: 340 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-vcc-RC', source: 'vcc', sourceHandle: 'source', target: 'RC', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RC-C', source: 'RC', sourceHandle: 'source', target: 'Q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-Q1-gnd', source: 'Q1', sourceHandle: 'E', target: 'gnd_q1', targetHandle: 'target', type: 'straight', style: wireStyle },

    // Collector to RF1
    { id: 'e-C-RF1', source: 'Q1', sourceHandle: 'C', target: 'RF1', targetHandle: 'source', type: 'step', style: wireStyle },
    // RF1 to C3 and RF2
    { id: 'e-RF1-C3', source: 'RF1', sourceHandle: 'target', target: 'C3', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C3-gnd', source: 'C3', sourceHandle: 'source', target: 'gnd_c3', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-RF1-RF2', source: 'RF1', sourceHandle: 'target', target: 'RF2', targetHandle: 'source', type: 'straight', style: wireStyle },
    // RF2 to Base
    { id: 'e-RF2-B', source: 'RF2', sourceHandle: 'target', target: 'Q1', targetHandle: 'B', type: 'step', style: wireStyle },

    { id: 'e-vi-C1', source: 'vi', sourceHandle: 'target', target: 'C1', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vi-gnd', source: 'vi', sourceHandle: 'source', target: 'gnd_vi', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-C1-B', source: 'C1', sourceHandle: 'source', target: 'Q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-C-C2', source: 'Q1', sourceHandle: 'C', target: 'C2', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-C2-vo', source: 'C2', sourceHandle: 'source', target: 'vo', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  return { nodes, edges };
};

// =============================================================================
// 13. RC LOW-PASS FILTER SCHEMATIC
// =============================================================================
export const rcLowPassSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  const nodes: Node[] = [
    { id: 'in', type: 'default', position: { x: 50, y: 150 }, data: { label: `Vin = ${fmtVal(params.Vin, 1)}V` }, style: terminalStyle },
    { id: 'R', type: 'resistor', position: { x: 140, y: 150 }, data: { label: `R = ${fmtVal(params.R, 1)}k` } },
    { id: 'C', type: 'capacitor', position: { x: 260, y: 180 }, data: { label: `C = ${fmtVal(params.C, 100)}nF`, direction: 'vertical' } },
    { id: 'out', type: 'default', position: { x: 340, y: 150 }, data: { label: 'Vout' }, style: terminalStyle },
    { id: 'gnd', type: 'ground', position: { x: 260, y: 280 }, data: {} },
  ];

  const edges: Edge[] = [
    { id: 'e-in-R', source: 'in', sourceHandle: 'source', target: 'R', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-R-C', source: 'R', sourceHandle: 'source', target: 'C', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-R-out', source: 'R', sourceHandle: 'source', target: 'out', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-C-gnd', source: 'C', sourceHandle: 'source', target: 'gnd', targetHandle: 'target', type: 'straight', style: wireStyle },
  ];

  return { nodes, edges };
};

// =============================================================================
// 14. DIODE I-V CHARACTERISTICS SCHEMATIC
// =============================================================================
export const diodeCharacteristicsSchematic = (params: Record<string, number>) => {
  const nodes: Node[] = [
    { id: 'vsource', type: 'voltage_source', position: { x: 80, y: 140 }, data: { label: `V = ${fmtVal(params.V || params.Vbr, 5)}V` } },
    { id: 'resistor', type: 'resistor', position: { x: 200, y: 60 }, data: { label: `R = ${fmtVal(params.R, 1)}k` } },
    { id: 'diode', type: 'diode', position: { x: 340, y: 140 }, data: { label: 'D1 (1N4148)', direction: 'vertical' } },
    { id: 'gnd', type: 'ground', position: { x: 210, y: 260 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vsource-resistor', source: 'vsource', sourceHandle: 'target', target: 'resistor', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-resistor-diode', source: 'resistor', sourceHandle: 'source', target: 'diode', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-diode-gnd', source: 'diode', sourceHandle: 'source', target: 'gnd', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-vsource-gnd', source: 'vsource', sourceHandle: 'source', target: 'gnd', targetHandle: 'target', type: 'step', style: wireStyle }
  ];

  return { nodes, edges };
};

// =============================================================================
// 15. BJT INPUT & OUTPUT CHARACTERISTICS SCHEMATIC
// =============================================================================
export const bjtInputCharacteristicsSchematic = (params: Record<string, number>) => {
  const nodes: Node[] = [
    { id: 'vbb', type: 'voltage_source', position: { x: 80, y: 220 }, data: { label: `V_BB (Base sweep)` } },
    { id: 'rb', type: 'resistor', position: { x: 170, y: 235 }, data: { label: `RB = 100k` } },
    { id: 'q1', type: 'bjt', position: { x: 300, y: 220 }, data: { label: 'Q1 (NPN)' } },
    { id: 'vcc', type: 'voltage_source', position: { x: 500, y: 220 }, data: { label: `V_CC = ${fmtVal(params.VCC, 10)}V` } },
    { id: 'rc', type: 'resistor', position: { x: 320, y: 120 }, data: { label: `RC = 1k`, direction: 'vertical' } },
    { id: 'gnd', type: 'ground', position: { x: 320, y: 340 }, data: {} },
    { id: 'gnd_vbb', type: 'ground', position: { x: 80, y: 340 }, data: {} },
    { id: 'gnd_vcc', type: 'ground', position: { x: 500, y: 340 }, data: {} }
  ];

  const edges: Edge[] = [
    { id: 'e-vbb-rb', source: 'vbb', sourceHandle: 'target', target: 'rb', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-rb-b', source: 'rb', sourceHandle: 'source', target: 'q1', targetHandle: 'B', type: 'straight', style: wireStyle },
    { id: 'e-vcc-rc', source: 'vcc', sourceHandle: 'target', target: 'rc', targetHandle: 'target', type: 'step', style: wireStyle },
    { id: 'e-rc-c', source: 'rc', sourceHandle: 'source', target: 'q1', targetHandle: 'C', type: 'straight', style: wireStyle },
    { id: 'e-q1-gnd', source: 'q1', sourceHandle: 'E', target: 'gnd', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-vbb-gnd', source: 'vbb', sourceHandle: 'source', target: 'gnd_vbb', targetHandle: 'target', type: 'straight', style: wireStyle },
    { id: 'e-vcc-gnd', source: 'vcc', sourceHandle: 'source', target: 'gnd_vcc', targetHandle: 'target', type: 'straight', style: wireStyle }
  ];

  return { nodes, edges };
};

export const bjtOutputCharacteristicsSchematic = (params: Record<string, number>) => {
  return bjtInputCharacteristicsSchematic(params);
};

// =============================================================================
// FALLBACK PARAMETER BOX SCHEMATIC
// =============================================================================
export const paramBoxSchematic = (params: Record<string, number>): { nodes: Node[], edges: Edge[] } => {
  return {
    nodes: Object.entries(params ?? {}).map(([id, value], index) => ({
      id,
      position: { x: 50 + (index % 4) * 150, y: 50 + Math.floor(index / 4) * 100 },
      data: { label: `${id} = ${fmtVal(value)}` },
      type: 'default',
      style: {
        background: '#1a1a1c',
        color: '#e0e0e0',
        border: '1px solid #10b981',
        borderRadius: '6px',
        fontSize: '12px',
        fontFamily: 'monospace'
      }
    })),
    edges: []
  };
};

// =============================================================================
// MASTER ROUTER: getSchematicForCircuit
// =============================================================================
export const getSchematicForCircuit = (circuitId: string, params: Record<string, number>) => {
  // Pre-process synthesized parameters for reverse design circuits
  const p = { ...params };

  switch (circuitId) {
    // Reverse Design Circuits with synthesized components
    case 'bjt_ce_voltage_divider_split_re_reverse_design_ac':
      return bjtCeSplitReSchematic(p);

    case 'bjt_collector_dc_feedback_amplifier_ac':
      return bjtCollectorDcFeedbackSchematic(p);

    case 'bjt_collector_feedback_reverse_design_ac': {
      // Synthesize RC, RF, VCC for reverse design
      const icq = p.ICQ || 2.5;
      const re = 26 / icq;
      const av = p.Av_target || 160;
      const ai = p.Ai_target || 19;
      const beta = p.beta || 200;
      p.RC = p.RC || Number(((av * re) / 1000).toFixed(2));
      p.RF = p.RF || Number(((ai * p.RC) / Math.max(1, beta - ai)).toFixed(2));
      p.VCC = p.VCC || Number((icq * p.RC + (p.VBE || 0.7) + (icq / beta) * p.RF).toFixed(1));
      return bjtCollectorFeedbackSchematic(p, true);
    }

    case 'bjt_ce_unbypassed_reverse_design_ac': {
      const rc = p.RC || 2.2;
      const av = p.Av_target || 4;
      p.RE = p.RE || Math.max(0.1, Number((rc / av - 0.02).toFixed(2)));
      return bjtEmitterBiasSchematic(p, true, false);
    }

    case 'bjt_emitter_follower_reverse_design_zi': {
      const zi = p.Zi_target || 50;
      const re = p.RE || 3.3;
      const beta = p.beta || 100;
      const zb = (beta + 1) * re;
      p.RB = p.RB || Number(((zi * zb) / Math.max(1, zb - zi)).toFixed(1));
      return bjtEmitterFollowerSchematic(p, true);
    }

    case 'bjt_cascaded_reverse_design_av':
    case 'bjt_cascaded_system_ac':
      return bjtCascadedSystemSchematic(p);

    case 'bjt_feedback_pair_amplifier_ac':
      return bjtFeedbackPairSchematic(p);

    case 'bjt_ce_fixed_bias_amplifier_ac':
    case 'bjt_ce_fixed_bias_reverse_design_ac':
      return bjtFixedBiasSchematic(p, true);

    case 'bjt_ce_bypassed_emitter_bias_amplifier_ac':
      return bjtEmitterBiasSchematic(p, true, true);

    case 'bjt_ce_unbypassed_emitter_bias_amplifier_ac':
    case 'bjt_ce_unbypassed_ac':
      return bjtEmitterBiasSchematic(p, true, false);

    case 'bjt_voltage_divider_ac':
    case 'bjt_ce_voltage_divider_amplifier_ac':
      return bjtCeSchematic(p, true);

    case 'bjt_collector_feedback_amplifier_ac':
      return bjtCollectorFeedbackSchematic(p, true);

    case 'bjt_common_base_amplifier_ac':
      return bjtCommonBaseSchematic(p, true);

    case 'bjt_emitter_follower_amplifier_ac':
      return bjtEmitterFollowerSchematic(p, true);

    case 'bjt_darlington_amplifier_ac':
      return bjtDarlingtonSchematic(p, true);

    case 'bjt_voltage_divider_ce':
    case 'bjt_voltage_divider_dc':
    case 'bjt_voltage_divider_bias':
      return bjtCeSchematic(p, false);

    case 'bjt_fixed_bias':
    case 'bjt_fixed_bias_dc':
      return bjtFixedBiasSchematic(p, false);

    case 'bjt_emitter_bias_dc':
    case 'bjt_emitter_feedback_bias':
      return bjtEmitterBiasSchematic(p, false);

    case 'bjt_collector_feedback_bias':
    case 'bjt_collector_feedback_dc':
      return bjtCollectorFeedbackSchematic(p, false);

    case 'bjt_common_base_dc':
      return bjtCommonBaseSchematic(p, false);

    case 'bjt_emitter_follower_dc':
    case 'emitter_follower':
      return bjtEmitterFollowerSchematic(p, false);

    case 'bjt_darlington_dc':
      return bjtDarlingtonSchematic(p, false);

    case 'bjt_cascode_dc':
      return bjtCascodeSchematic(p);

    case 'rc_low_pass':
      return rcLowPassSchematic(p);

    case 'bjt_input_characteristics':
      return bjtInputCharacteristicsSchematic(p);

    case 'bjt_output_characteristics':
      return bjtOutputCharacteristicsSchematic(p);

    case 'diode_characteristics':
      return diodeCharacteristicsSchematic(p);

    default:
      return paramBoxSchematic(p);
  }
};
