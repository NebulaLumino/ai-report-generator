import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const getClient = () =>
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
  });

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert business report analyst. Based on the provided data and report requirements, generate a comprehensive report including:
1. Executive Summary (2-3 sentences, key findings)
2. Data Overview (what data was analyzed, time period, scope)
3. Key Findings (3-5 bullet points with "so what" interpretation)
4. Trend Analysis (changes, patterns, anomalies)
5. KPI Breakdown (if applicable, with status indicators)
6. Chart Suggestions (best chart types for each data series)
7. Narrative Insights (explain the "so what" behind the numbers)
8. Recommendations (actionable next steps based on data)

Use clear headers, bullet points, and professional formatting.`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
