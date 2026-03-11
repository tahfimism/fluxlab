import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMemo } from 'react';
import { getSchematicForCircuit } from './schematic/Circuits';
import { schematicNodeTypes } from './schematic/Nodes';

interface InteractiveSchematicProps {
  circuitId: string;
  params: Record<string, number>;
  activeComponent?: string | null;
}

export function InteractiveSchematic({ circuitId, params, activeComponent }: InteractiveSchematicProps) {
  const { nodes, edges } = useMemo(() => {
    const schematic = getSchematicForCircuit(circuitId, params);
    if (activeComponent) {
      schematic.nodes = schematic.nodes.map(n => ({
        ...n,
        style: n.id === activeComponent ? { ...n.style, border: '2px solid #FFD700', borderRadius: '4px', boxShadow: '0 0 10px #FFD700' } : n.style
      }));
    }
    return schematic;
  }, [circuitId, params, activeComponent]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={schematicNodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={12} size={1} color="#2A2A2D" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}