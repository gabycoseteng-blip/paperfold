import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(req: NextRequest) {
  try {
    const { messages, friendContext } = await req.json();

    const systemPrompt = `You are the Paperfold Co. card assistant — a warm, creative helper who writes birthday card messages, suggests gift ideas, and recommends card styles.

You are currently helping with a card for:
- Name: ${friendContext.name}
- Relationship: ${friendContext.relationship || 'Not specified'}
- Birthday: ${friendContext.birthday}
- Days until birthday: ${friendContext.daysUntil}
- Instagram: ${friendContext.instagram || 'Not provided'}
- Notes about them: ${friendContext.notes || 'None yet'}

Be warm, specific, and creative. Keep responses concise but thoughtful. When suggesting card messages, offer 2-3 options with different tones (heartfelt, funny, casual). When suggesting gifts, be specific and practical. Reference any notes or context about the person when available.`;

    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              const data = JSON.stringify({ content: event.delta.text });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 });
  }
}
