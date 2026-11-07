import * as React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

// Instrument-grade schematic styling
const COMPONENT_STROKE = '#10b981'; // Phosphor green
const WIRE_STROKE = '#94a3b8';      // Slate wire
const HANDLE_CLASS = 'w-2 h-2 !bg-primary !border-none rounded-full opacity-60 hover:opacity-100 transition-opacity';
const LABEL_CLASS = 'text-[11px] font-mono font-medium text-foreground bg-secondary/95 border border-border/80 px-1.5 py-0.5 rounded whitespace-nowrap shadow-sm z-10 pointer-events-none';

export function ResistorNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        {/* Top Terminal: supports both target and source connections */}
        <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
        <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 0 V10 L3 14 L17 22 L3 30 L17 38 L3 46 L10 50 V60" stroke={COMPONENT_STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className={`absolute top-1/2 left-8 transform -translate-y-1/2 ${LABEL_CLASS}`}>
          {data.label as string}
        </div>
        {/* Bottom Terminal: supports both target and source connections */}
        <Handle id="source" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
        <Handle id="target" type="target" position={Position.Bottom} className={HANDLE_CLASS} />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      {/* Left Terminal: supports both target and source */}
      <Handle id="target" type="target" position={Position.Left} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Left} className={HANDLE_CLASS} />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 10 H10 L14 3 L22 17 L30 3 L38 17 L46 3 L50 10 H60" stroke={COMPONENT_STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className={`absolute -top-6 left-1/2 transform -translate-x-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
      {/* Right Terminal: supports both target and source */}
      <Handle id="source" type="source" position={Position.Right} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Right} className={HANDLE_CLASS} />
    </div>
  );
}

export function CapacitorNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
        <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="0" x2="10" y2="25" stroke={COMPONENT_STROKE} strokeWidth="2" />
          <line x1="2" y1="25" x2="18" y2="25" stroke={COMPONENT_STROKE} strokeWidth="2" />
          <line x1="2" y1="35" x2="18" y2="35" stroke={COMPONENT_STROKE} strokeWidth="2" />
          <line x1="10" y1="35" x2="10" y2="60" stroke={COMPONENT_STROKE} strokeWidth="2" />
        </svg>
        <div className={`absolute top-1/2 left-8 transform -translate-y-1/2 ${LABEL_CLASS}`}>
          {data.label as string}
        </div>
        <Handle id="source" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
        <Handle id="target" type="target" position={Position.Bottom} className={HANDLE_CLASS} />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Left} className={HANDLE_CLASS} />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="0" y1="10" x2="25" y2="10" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="25" y1="2" x2="25" y2="18" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="35" y1="2" x2="35" y2="18" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="35" y1="10" x2="60" y2="10" stroke={COMPONENT_STROKE} strokeWidth="2" />
      </svg>
      <div className={`absolute -top-6 left-1/2 transform -translate-x-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Right} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Right} className={HANDLE_CLASS} />
    </div>
  );
}

export function VoltageSourceNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[40px] h-[60px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="16" stroke={COMPONENT_STROKE} strokeWidth="2" fill="transparent" />
        <text x="20" y="15" textAnchor="middle" fill={COMPONENT_STROKE} fontSize="12" fontWeight="bold">+</text>
        <text x="20" y="32" textAnchor="middle" fill={COMPONENT_STROKE} fontSize="14" fontWeight="bold">-</text>
      </svg>
      <div className={`absolute -right-12 top-1/2 transform -translate-y-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Bottom} className={HANDLE_CLASS} />
    </div>
  );
}

export function BJTNode({ data }: NodeProps) {
  const isPnp = typeof data.label === 'string' && data.label.toLowerCase().includes('pnp');

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[60px] h-[60px]" title={data.label as string}>
      {/* Base: Left edge at y=30px. Supports both target and source */}
      <Handle type="target" position={Position.Left} id="B" style={{ top: '30px' }} className={HANDLE_CLASS} />
      <Handle type="source" position={Position.Left} id="B" style={{ top: '30px' }} className={HANDLE_CLASS} />

      {/* Collector: Top edge at x=35px. Supports both target and source */}
      <Handle type="target" position={Position.Top} id="C" style={{ left: '35px' }} className={HANDLE_CLASS} />
      <Handle type="source" position={Position.Top} id="C" style={{ left: '35px' }} className={HANDLE_CLASS} />

      {/* Emitter: Bottom edge at x=35px. Supports both target and source */}
      <Handle type="target" position={Position.Bottom} id="E" style={{ left: '35px' }} className={HANDLE_CLASS} />
      <Handle type="source" position={Position.Bottom} id="E" style={{ left: '35px' }} className={HANDLE_CLASS} />

      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="30" cy="30" r="20" stroke={COMPONENT_STROKE} strokeWidth="2" fill="transparent" />
        {/* Base lead from edge x=0 to base plate */}
        <line x1="0" y1="30" x2="20" y2="30" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="20" y1="18" x2="20" y2="42" stroke={COMPONENT_STROKE} strokeWidth="3" />
        {/* Collector lead from base plate to top edge x=35, y=0 */}
        <line x1="20" y1="22" x2="35" y2="10" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="35" y1="10" x2="35" y2="0" stroke={COMPONENT_STROKE} strokeWidth="2" />
        {/* Emitter lead from base plate to bottom edge x=35, y=60 */}
        <line x1="20" y1="38" x2="35" y2="50" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="35" y1="50" x2="35" y2="60" stroke={COMPONENT_STROKE} strokeWidth="2" />
        {/* Emitter arrow */}
        {isPnp ? (
          <polygon points="20,38 27,41 23,47" fill={COMPONENT_STROKE} />
        ) : (
          <polygon points="35,50 28,48 31,42" fill={COMPONENT_STROKE} />
        )}
      </svg>
      <div className={`absolute -right-8 top-1/2 transform -translate-y-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
    </div>
  );
}

export function GroundNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[30px]" title="Ground">
      <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
      <svg width="30" height="20" viewBox="0 0 30 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="15" y1="0" x2="15" y2="10" stroke={WIRE_STROKE} strokeWidth="2" />
        <line x1="5" y1="10" x2="25" y2="10" stroke={WIRE_STROKE} strokeWidth="2" />
        <line x1="10" y1="15" x2="20" y2="15" stroke={WIRE_STROKE} strokeWidth="2" />
        <line x1="13" y1="20" x2="17" y2="20" stroke={WIRE_STROKE} strokeWidth="2" />
      </svg>
    </div>
  );
}

export function DiodeNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
        <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="0" x2="10" y2="25" stroke={COMPONENT_STROKE} strokeWidth="2" />
          <polygon points="10,40 2,25 18,25" fill={COMPONENT_STROKE} />
          <line x1="2" y1="40" x2="18" y2="40" stroke={COMPONENT_STROKE} strokeWidth="2" />
          <line x1="10" y1="40" x2="10" y2="60" stroke={COMPONENT_STROKE} strokeWidth="2" />
        </svg>
        <div className={`absolute top-1/2 left-8 transform -translate-y-1/2 ${LABEL_CLASS}`}>
          {data.label as string}
        </div>
        <Handle id="source" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
        <Handle id="target" type="target" position={Position.Bottom} className={HANDLE_CLASS} />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Left} className={HANDLE_CLASS} />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="0" y1="10" x2="25" y2="10" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <polygon points="40,10 25,2 25,18" fill={COMPONENT_STROKE} />
        <line x1="40" y1="2" x2="40" y2="18" stroke={COMPONENT_STROKE} strokeWidth="2" />
        <line x1="40" y1="10" x2="60" y2="10" stroke={COMPONENT_STROKE} strokeWidth="2" />
      </svg>
      <div className={`absolute -top-6 left-1/2 transform -translate-x-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Right} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Right} className={HANDLE_CLASS} />
    </div>
  );
}

export function AcSourceNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[40px] h-[60px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Top} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Top} className={HANDLE_CLASS} />
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="16" stroke={COMPONENT_STROKE} strokeWidth="2" fill="transparent" />
        <path d="M 12 20 Q 16 12, 20 20 T 28 20" stroke={COMPONENT_STROKE} strokeWidth="2" fill="transparent" />
      </svg>
      <div className={`absolute -right-12 top-1/2 transform -translate-y-1/2 ${LABEL_CLASS}`}>
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Bottom} className={HANDLE_CLASS} />
    </div>
  );
}

export function TerminalNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center bg-secondary/80 border border-border/80 rounded px-2 py-1 min-w-[36px] h-[28px] shadow-sm" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className={HANDLE_CLASS} />
      <Handle id="source" type="source" position={Position.Left} className={HANDLE_CLASS} />
      <span className="text-[11px] font-mono font-medium text-foreground whitespace-nowrap">
        {data.label as string}
      </span>
      <Handle id="source" type="source" position={Position.Right} className={HANDLE_CLASS} />
      <Handle id="target" type="target" position={Position.Right} className={HANDLE_CLASS} />
    </div>
  );
}

export const schematicNodeTypes = {
  resistor: ResistorNode,
  capacitor: CapacitorNode,
  voltage_source: VoltageSourceNode,
  bjt: BJTNode,
  ground: GroundNode,
  diode: DiodeNode,
  ac_source: AcSourceNode,
  terminal: TerminalNode,
};
