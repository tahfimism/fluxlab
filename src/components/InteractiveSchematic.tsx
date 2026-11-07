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
      schematic.nodes = schematic.nodes.map((n) => ({
        ...n,
        style:
          n.id === activeComponent
            ? {
                ...n.style,
                border: '1.5px solid hsl(var(--primary))',
                borderRadius: '6px',
                backgroundColor: 'hsl(var(--primary) / 0.08)',
              }
            : n.style,
      }));
    }
    return schematic;
  }, [circuitId, params, activeComponent]);

  return (
    <div className="w-full h-full relative bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={schematicNodeTypes}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={16} size={1} color="hsl(var(--border) / 0.6)" />
        <Controls showInteractive={false} className="!m-2" />
      </ReactFlow>
    </div>
  );
}
