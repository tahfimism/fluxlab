import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMemo } from 'react';
import { getSchematicForCircuit } from './schematic/Circuits';
import { schematicNodeTypes } from './schematic/Nodes';

interface InteractiveSchematicProps {
  circuitId: string;
  params: Record<string, number>;
}

export function InteractiveSchematic({ circuitId, params }: InteractiveSchematicProps) {
  const { nodes, edges } = useMemo(() => getSchematicForCircuit(circuitId, params), [circuitId, params]);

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