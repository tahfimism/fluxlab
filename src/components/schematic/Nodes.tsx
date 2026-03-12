import * as React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export function ResistorNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 0 V10 L2 14 L18 22 L2 30 L18 38 L2 46 L10 50 V60" stroke="#FF3300" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
          {data.label as string}
        </div>
        <Handle id="source" type="source" position={Position.Bottom} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 10 H10 L14 2 L22 18 L30 2 L38 18 L46 2 L50 10 H60" stroke="#FF3300" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Right} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
    </div>
  );
}

export function CapacitorNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="0" x2="10" y2="25" stroke="#FF3300" strokeWidth="2" />
          <line x1="2" y1="25" x2="18" y2="25" stroke="#FF3300" strokeWidth="2" />
          <line x1="2" y1="35" x2="18" y2="35" stroke="#FF3300" strokeWidth="2" />
          <line x1="10" y1="35" x2="10" y2="60" stroke="#FF3300" strokeWidth="2" />
        </svg>
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
          {data.label as string}
        </div>
        <Handle id="source" type="source" position={Position.Bottom} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="0" y1="10" x2="25" y2="10" stroke="#FF3300" strokeWidth="2" />
        <line x1="25" y1="2" x2="25" y2="18" stroke="#FF3300" strokeWidth="2" />
        <line x1="35" y1="2" x2="35" y2="18" stroke="#FF3300" strokeWidth="2" />
        <line x1="35" y1="10" x2="60" y2="10" stroke="#FF3300" strokeWidth="2" />
      </svg>
      <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Right} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
    </div>
  );
}

export function VoltageSourceNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[40px] h-[60px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="16" stroke="#FF3300" strokeWidth="2" fill="transparent" />
        <text x="20" y="15" textAnchor="middle" fill="#FF3300" fontSize="12" fontWeight="bold">+</text>
        <text x="20" y="32" textAnchor="middle" fill="#FF3300" fontSize="14" fontWeight="bold">-</text>
      </svg>
      <div className="absolute -right-10 top-1/2 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded">
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Bottom} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
    </div>
  );
}

export function BJTNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center bg-transparent w-[60px] h-[60px]" title={data.label as string}>
      <Handle type="target" position={Position.Left} id="B" style={{ top: '50%' }} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <Handle type="target" position={Position.Top} id="C" style={{ left: '50%' }} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <Handle type="source" position={Position.Bottom} id="E" style={{ left: '50%' }} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="30" cy="30" r="20" stroke="#FF3300" strokeWidth="2" fill="transparent" />
        <line x1="10" y1="30" x2="20" y2="30" stroke="#FF3300" strokeWidth="2" />
        <line x1="20" y1="18" x2="20" y2="42" stroke="#FF3300" strokeWidth="3" />
        <line x1="20" y1="22" x2="35" y2="10" stroke="#FF3300" strokeWidth="2" />
        <line x1="35" y1="10" x2="35" y2="0" stroke="#FF3300" strokeWidth="2" />
        <line x1="20" y1="38" x2="35" y2="50" stroke="#FF3300" strokeWidth="2" />
        <line x1="35" y1="50" x2="35" y2="60" stroke="#FF3300" strokeWidth="2" />
        {/* Emitter arrow */}
        <polygon points="35,50 28,48 31,42" fill="#FF3300" />
      </svg>
      <div className="absolute -right-6 top-1/2 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded">
        {data.label as string}
      </div>
    </div>
  );
}

export function GroundNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[30px]">
      <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="30" height="20" viewBox="0 0 30 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="15" y1="0" x2="15" y2="10" stroke="#E0E0E0" strokeWidth="2" />
        <line x1="5" y1="10" x2="25" y2="10" stroke="#E0E0E0" strokeWidth="2" />
        <line x1="10" y1="15" x2="20" y2="15" stroke="#E0E0E0" strokeWidth="2" />
        <line x1="13" y1="20" x2="17" y2="20" stroke="#E0E0E0" strokeWidth="2" />
      </svg>
    </div>
  );
}


export function DiodeNode({ data }: NodeProps) {
  const isVertical = data.direction === 'vertical';

  if (isVertical) {
    return (
      <div className="relative flex flex-col items-center justify-center bg-transparent w-[30px] h-[80px]" title={data.label as string}>
        <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
        <svg width="20" height="60" viewBox="0 0 20 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="0" x2="10" y2="25" stroke="#FF3300" strokeWidth="2" />
          <polygon points="10,40 2,25 18,25" fill="#FF3300" />
          <line x1="2" y1="40" x2="18" y2="40" stroke="#FF3300" strokeWidth="2" />
          <line x1="10" y1="40" x2="10" y2="60" stroke="#FF3300" strokeWidth="2" />
        </svg>
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
          {data.label as string}
        </div>
        <Handle id="source" type="source" position={Position.Bottom} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center bg-transparent w-[80px] h-[30px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Left} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="0" y1="10" x2="25" y2="10" stroke="#FF3300" strokeWidth="2" />
        <polygon points="40,10 25,2 25,18" fill="#FF3300" />
        <line x1="40" y1="2" x2="40" y2="18" stroke="#FF3300" strokeWidth="2" />
        <line x1="40" y1="10" x2="60" y2="10" stroke="#FF3300" strokeWidth="2" />
      </svg>
      <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded whitespace-nowrap">
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Right} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
    </div>
  );
}

export function AcSourceNode({ data }: NodeProps) {
  return (
    <div className="relative flex flex-col items-center justify-center bg-transparent w-[40px] h-[60px]" title={data.label as string}>
      <Handle id="target" type="target" position={Position.Top} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="16" stroke="#FF3300" strokeWidth="2" fill="transparent" />
        <path d="M 12 20 Q 16 12, 20 20 T 28 20" stroke="#FF3300" strokeWidth="2" fill="transparent" />
      </svg>
      <div className="absolute -right-10 top-1/2 transform -translate-y-1/2 text-[10px] font-mono font-bold text-[#E0E0E0] bg-[#0A0A0B] px-1 rounded">
        {data.label as string}
      </div>
      <Handle id="source" type="source" position={Position.Bottom} className="w-2 h-2 !bg-[#E0E0E0] !border-none" />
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
};
