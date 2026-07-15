import { streamText } from 'ai';
import { qualificationModel, SYSTEM_PROMPT } from '@/lib/ai-config';

// Ensure the endpoint is dynamic and not cached by Next.js
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Call streamText using Vercel AI SDK
    const result = streamText({
      model: qualificationModel,
      system: SYSTEM_PROMPT,
      messages,
      temperature: 0.7,
    });

    // Return the stream response using Vercel's protocol
    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('Error in chat API route:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An error occurred during text streaming.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
