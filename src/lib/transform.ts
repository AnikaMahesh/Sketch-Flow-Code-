import { Node, Edge, MarkerType } from 'reactflow';
import { FlowchartData } from '@/types/flowchart';

function mapNodeType(type: string): string {
  switch (type) {
    case 'input':
      return 'inputNode';
    case 'decision':
      return 'decisionNode';
    case 'output':
      return 'outputNode';
    default:
      return 'processNode';
  }
}

interface TransformCallbacks {
  onLabelChange?: (nodeId: string, newLabel: string) => void;
  onDelete?: (nodeId: string) => void;
  onEdgeLabelChange?: (edgeId: string, newLabel: string) => void;
  onEdgeDelete?: (edgeId: string) => void;
}

export function transformToReactFlow(
  data: FlowchartData,
  callbacks?: TransformCallbacks
): {
  nodes: Node[];
  edges: Edge[];
} {
  const nodes: Node[] = data.nodes.map((node) => ({
    id: node.id,
    type: mapNodeType(node.type),
    data: {
      label: node.label,
      onLabelChange: callbacks?.onLabelChange,
      onDelete: callbacks?.onDelete,
    },
    position: { x: 0, y: 0 },
  }));

  const nodeTypeMap = new Map(data.nodes.map((n) => [n.id, n.type]));

  const edges: Edge[] = data.edges.map((edge) => {
    const sourceType = nodeTypeMap.get(edge.source);
    let sourceHandle: string | undefined;

    if (sourceType === 'decision' && edge.label) {
      const label = edge.label.toLowerCase();
      if (label === 'yes') sourceHandle = 'yes';
      else if (label === 'no') sourceHandle = 'no';
    }

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle,
      label: edge.label || undefined,
      type: 'editableEdge',
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { strokeWidth: 2, stroke: '#6366f1' },
      labelStyle: { fontWeight: 600, fontSize: 12 },
      data: {
        onEdgeLabelChange: callbacks?.onEdgeLabelChange,
        onEdgeDelete: callbacks?.onEdgeDelete,
      },
    };
  });

  return { nodes, edges };
}
