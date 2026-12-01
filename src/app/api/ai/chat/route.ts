import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { processCustomerMessage } from '@/lib/ai-agents';

const chatSchema = z.object({
  conversationId: z.string().optional(),
  channel: z.enum(['messenger', 'whatsapp', 'web', 'live']).default('web'),
  message: z.string().min(1).max(2000),
  resellerCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = chatSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid chat payload' }, { status: 400 });
    }
    const result = await processCustomerMessage(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to process message';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
