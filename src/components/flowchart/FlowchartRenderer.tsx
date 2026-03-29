'use client';

import { useMemo, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { FlowchartData } from '@/types/flowchart';
import { transformToReactFlow } from '@/lib/transform';
import { getLayoutedElements } from '@/lib/flowchart-layout';
import { nodeTypes } from './CustomNodes';
import EditableEdge from './EditableEdge';
import { useAppStore } from '@/stores/useAppStore';

const edgeTypes = {
  editableEdge: EditableEdge,
};

interface FlowchartRendererProps {
  data: FlowchartData;
}

export default function FlowchartRenderer({ data }: FlowchartRendererProps) {
  const {
    updateNodeLabel,
    deleteNode,
    addNode,
    updateEdgeLabel,
    deleteEdge,
    addEdge: storeAddEdge,
  } = useAppStore();

  const onLabelChange = useCallback(
    (nodeId: string, newLabel: string) => updateNodeLabel(nodeId, newLabel),
    [updateNodeLabel]
  );

  const onDelete = useCallback(
    (nodeId: string) => deleteNode(nodeId),
    [deleteNode]
  );

  const onEdgeLabelChange = useCallback(
    (edgeId: string, newLabel: string) => updateEdgeLabel(edgeId, newLabel),
    [updateEdgeLabel]
  );

  const onEdgeDelete = useCallback(
    (edgeId: string) => deleteEdge(edgeId),
    [deleteEdge]
  );

  const { initialNodes, initialEdges } = useMemo(() => {
    const { nodes: rawNodes, edges: rawEdges } = transformToReactFlow(data, {
      onLabelChange,
      onDelete,
      onEdgeLabelChange,
      onEdgeDelete,
    });
    const { nodes, edges } = getLayoutedElements(rawNodes, rawEdges, 'TB');
    return { initialNodes: nodes, initialEdges: edges };
  }, [data, onLabelChange, onDelete, onEdgeLabelChange, onEdgeDelete]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Keep React Flow state in sync when the data from the store changes
  const prevDataRef = useRef(data);
  useEffect(() => {
    if (prevDataRef.current !== data) {
      prevDataRef.current = data;
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
  }, [data, initialNodes, initialEdges, setNodes, setEdges]);

  // Handle new connections drawn by the user
  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const edgeId = `edge_${Date.now()}`;
      storeAddEdge({
        id: edgeId,
        source: connection.source,
        target: connection.target,
        label: null,
      });
    },
    [storeAddEdge]
  );

  // Counter for generating unique node IDs
  const nodeCounterRef = useRef(data.nodes.length);

  const handleAddNode = useCallback(
    (type: 'input' | 'process' | 'decision' | 'output') => {
      nodeCounterRef.current += 1;
      const shapeMap: Record<string, 'rectangle' | 'diamond' | 'circle' | 'rounded'> = {
        input: 'rounded',
        process: 'rectangle',
        decision: 'diamond',
        output: 'rounded',
      };
      addNode({
        id: `node_${Date.now()}`,
        label: `New ${type}`,
        type,
        shape: shapeMap[type],
      });
    },
    [addNode]
  );

  return (
    <div className="w-full h-full relative">
      {/* Toolbar for adding nodes */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-white/95 backdrop-blur border border-gray-200 rounded-lg shadow-md px-2 py-1.5">
        <span className="text-xs font-medium text-gray-500 mr-1">Add:</span>
        <button
          onClick={() => handleAddNode('input')}
          className="px-2 py-1 text-xs font-medium rounded border border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
          title="Add input node"
        >
          Input
        </button>
        <button
          onClick={() => handleAddNode('process')}
          className="px-2 py-1 text-xs font-medium rounded border border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors"
          title="Add process node"
        >
          Process
        </button>
        <button
          onClick={() => handleAddNode('decision')}
          className="px-2 py-1 text-xs font-medium rounded border border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition-colors"
          title="Add decision node"
        >
          Decision
        </button>
        <button
          onClick={() => handleAddNode('output')}
          className="px-2 py-1 text-xs font-medium rounded border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
          title="Add output node"
        >
          Output
        </button>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        attributionPosition="bottom-left"
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background color="#e2e8f0" gap={16} />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          style={{ background: '#f8fafc' }}
        />
      </ReactFlow>
    </div>
  );
}
