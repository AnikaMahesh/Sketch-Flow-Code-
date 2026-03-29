import { create } from 'zustand';
import { FlowchartData, FlowchartNode, FlowchartEdge } from '@/types/flowchart';

interface AppState {
  uploadedImage: string | null;
  isAnalyzing: boolean;
  flowchartData: FlowchartData | null;
  analysisError: string | null;
  isGenerating: boolean;
  generatedCode: string | null;
  generationError: string | null;

  setUploadedImage: (image: string | null) => void;
  setAnalyzing: (loading: boolean) => void;
  setFlowchartData: (data: FlowchartData | null) => void;
  setAnalysisError: (error: string | null) => void;
  setGenerating: (loading: boolean) => void;
  setGeneratedCode: (code: string | null) => void;
  setGenerationError: (error: string | null) => void;
  reset: () => void;

  // Flowchart editing actions
  updateNodeLabel: (nodeId: string, newLabel: string) => void;
  deleteNode: (nodeId: string) => void;
  addNode: (node: FlowchartNode) => void;
  updateEdgeLabel: (edgeId: string, newLabel: string) => void;
  deleteEdge: (edgeId: string) => void;
  addEdge: (edge: FlowchartEdge) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  uploadedImage: null,
  isAnalyzing: false,
  flowchartData: null,
  analysisError: null,
  isGenerating: false,
  generatedCode: null,
  generationError: null,

  setUploadedImage: (image) => set({ uploadedImage: image, analysisError: null }),
  setAnalyzing: (loading) => set({ isAnalyzing: loading }),
  setFlowchartData: (data) => set({ flowchartData: data, analysisError: null }),
  setAnalysisError: (error) => set({ analysisError: error }),
  setGenerating: (loading) => set({ isGenerating: loading }),
  setGeneratedCode: (code) => set({ generatedCode: code, generationError: null }),
  setGenerationError: (error) => set({ generationError: error }),
  reset: () =>
    set({
      uploadedImage: null,
      isAnalyzing: false,
      flowchartData: null,
      analysisError: null,
      isGenerating: false,
      generatedCode: null,
      generationError: null,
    }),

  updateNodeLabel: (nodeId, newLabel) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        nodes: flowchartData.nodes.map((n) =>
          n.id === nodeId ? { ...n, label: newLabel } : n
        ),
      },
    });
  },

  deleteNode: (nodeId) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        nodes: flowchartData.nodes.filter((n) => n.id !== nodeId),
        edges: flowchartData.edges.filter(
          (e) => e.source !== nodeId && e.target !== nodeId
        ),
      },
    });
  },

  addNode: (node) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        nodes: [...flowchartData.nodes, node],
      },
    });
  },

  updateEdgeLabel: (edgeId, newLabel) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        edges: flowchartData.edges.map((e) =>
          e.id === edgeId ? { ...e, label: newLabel || null } : e
        ),
      },
    });
  },

  deleteEdge: (edgeId) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        edges: flowchartData.edges.filter((e) => e.id !== edgeId),
      },
    });
  },

  addEdge: (edge) => {
    const { flowchartData } = get();
    if (!flowchartData) return;
    set({
      flowchartData: {
        ...flowchartData,
        edges: [...flowchartData.edges, edge],
      },
    });
  },
}));
