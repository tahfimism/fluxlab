import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface InteractiveSchematicProps {
  circuitId: string;
  params: Record<string, number>;
}

// Basic implementation of InteractiveSchematic
export function InteractiveSchematic({ circuitId, params }: InteractiveSchematicProps) {
  // We don't have full schematic node definitions yet, so we'll render a placeholder
  // that at least shows the components dynamically instead of a static string.

  const nodes = Object.entries(params ?? {}).map(([id, value], index) => ({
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
  }));

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow nodes={nodes} edges={[]} fitView>
        <Background gap={12} size={1} color="#2A2A2D" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}