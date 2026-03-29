export const ANALYZE_SKETCH_PROMPT = `You are a flowchart analysis expert. Analyze this hand-drawn sketch of a flowchart and extract all nodes and edges.

For each node, identify:
- A unique ID (e.g., "node_1", "node_2", etc.)
- The text label written inside the shape
- The shape type: "rectangle" for rectangles/parallelograms, "diamond" for diamond shapes, "circle" for circles, "rounded" for rounded/oval shapes
- The semantic type: "input" (start/input nodes, usually rectangles at top), "decision" (diamond shapes with yes/no branches), "process" (action/processing steps), or "output" (final result/end nodes)

For each edge (arrow/connection), identify:
- A unique ID (e.g., "edge_1", "edge_2", etc.)
- The source node ID (where the arrow starts)
- The target node ID (where the arrow points to)
- Any label on the arrow (e.g., "yes", "no") or null if no label

Important rules:
- Follow the flow from top to bottom
- Decision nodes (diamonds) typically have "yes" and "no" labeled branches
- Preserve the exact text written in each shape
- Make sure every edge source and target references a valid node ID

Return ONLY valid JSON matching this exact schema:
{
  "nodes": [
    {
      "id": "string",
      "label": "string",
      "type": "input" | "decision" | "process" | "output",
      "shape": "rectangle" | "diamond" | "circle" | "rounded"
    }
  ],
  "edges": [
    {
      "id": "string",
      "source": "string (node id)",
      "target": "string (node id)",
      "label": "string or null"
    }
  ],
  "description": "A one-sentence summary of what this flowchart describes"
}`;

export const GENERATE_APP_PROMPT = `You are an expert frontend developer. Given the following flowchart description and structure, generate a complete, self-contained HTML application that implements the logic described in the flowchart.

Flowchart Description: {description}

Flowchart Structure:
{structure}

Requirements:
1. Generate a SINGLE complete HTML file with inline CSS and JavaScript
2. The app must be fully functional and interactive
3. Use clean, modern styling with a centered layout, good typography, subtle shadows, and a professional color scheme
4. If the flowchart involves math/equations, include KaTeX from CDN for LaTeX rendering:
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
   <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
5. Implement each node as a step in the user interface:
   - "input" nodes become input fields or forms
   - "decision" nodes become conditional branching logic
   - "process" nodes become processing/computation steps shown to the user
   - "output" nodes become result displays
6. For decision nodes, implement the actual branching logic (e.g., checking if variables exist)
7. Show a clear step-by-step flow so the user can see the current stage
8. Add a "Start Over" button to reset the app
9. Make sure the app actually WORKS - it should compute results, handle inputs, etc.
10. Use math.js from CDN for any mathematical computation: <script src="https://cdn.jsdelivr.net/npm/mathjs@12.2.1/lib/browser/math.min.js"></script>

Return ONLY the complete HTML document. No markdown fences, no explanation, just pure HTML starting with <!DOCTYPE html>.`;
