import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { GENERATE_APP_PROMPT } from '@/lib/prompts';
import { FlowchartData } from '@/types/flowchart';

function serializeFlowchart(data: FlowchartData): string {
  const lines: string[] = [];

  lines.push('Nodes:');
  for (const node of data.nodes) {
    lines.push(`  - [${node.id}] "${node.label}" (type: ${node.type}, shape: ${node.shape})`);
  }

  lines.push('\nConnections:');
  for (const edge of data.edges) {
    const label = edge.label ? ` [label: "${edge.label}"]` : '';
    lines.push(`  - ${edge.source} → ${edge.target}${label}`);
  }

  return lines.join('\n');
}

export async function POST(request: NextRequest) {
  try {
    const { flowchartData } = (await request.json()) as {
      flowchartData: FlowchartData;
    };

    if (!flowchartData?.nodes || !flowchartData?.edges) {
      return NextResponse.json(
        { error: 'Invalid flowchart data' },
        { status: 400 }
      );
    }

    const structure = serializeFlowchart(flowchartData);
    const prompt = GENERATE_APP_PROMPT
      .replace('{description}', flowchartData.description)
      .replace('{structure}', structure);

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 16384,
      temperature: 0.3,
    });

    let code = response.choices[0]?.message?.content;
    if (!code) {
      return NextResponse.json(
        { error: 'No code generated' },
        { status: 500 }
      );
    }

    // Strip markdown fences if present
    code = code.replace(/^```html?\n?/i, '').replace(/\n?```$/i, '').trim();

    return NextResponse.json({ code });
  } catch (error) {
    console.error('Error generating app:', error);
    return NextResponse.json(
      { error: 'Failed to generate app. Please try again.' },
      { status: 500 }
    );
  }
}
