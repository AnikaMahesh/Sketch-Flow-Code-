import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { ANALYZE_SKETCH_PROMPT } from '@/lib/prompts';
import { FlowchartData } from '@/types/flowchart';

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const base64Data = image.includes('base64,')
      ? image.split('base64,')[1]
      : image;

    const mimeMatch = image.match(/data:(image\/\w+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: ANALYZE_SKETCH_PROMPT },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Data}`,
                detail: 'high',
              },
            },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4096,
      temperature: 0.1,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: 'No response from AI model' },
        { status: 500 }
      );
    }

    const flowchartData: FlowchartData = JSON.parse(content);

    if (!flowchartData.nodes || !flowchartData.edges) {
      return NextResponse.json(
        { error: 'Invalid flowchart data returned from AI' },
        { status: 422 }
      );
    }

    return NextResponse.json(flowchartData);
  } catch (error) {
    console.error('Error analyzing sketch:', error);
    return NextResponse.json(
      { error: 'Failed to analyze sketch. Please try again.' },
      { status: 500 }
    );
  }
}
