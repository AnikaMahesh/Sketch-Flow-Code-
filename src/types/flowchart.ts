export interface FlowchartNode {
  id: string;
  label: string;
  type: 'input' | 'decision' | 'process' | 'output';
  shape: 'rectangle' | 'diamond' | 'circle' | 'rounded';
}

export interface FlowchartEdge {
  id: string;
  source: string;
  target: string;
  label: string | null;
}

export interface FlowchartData {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
  description: string;
}
