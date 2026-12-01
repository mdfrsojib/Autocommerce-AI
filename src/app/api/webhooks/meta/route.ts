import { NextRequest, NextResponse } from 'next/server';
import { processCustomerMessage } from '@/lib/ai-agents';

// Official Meta Messenger & WhatsApp Cloud API Webhook Handler
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode');
  const token = req.nextUrl.searchParams.get('hub.verify_token');
  const challenge = req.nextUrl.searchParams.get('hub.challenge');

  const expectedToken = process.env.META_VERIFY_TOKEN || 'autocommerce-verify-token';
  if (mode === 'subscribe' && token === expectedToken) {
    return new NextResponse(challenge || 'OK', { status: 200 });
  }
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as Record<string, any>;
    const entry = payload?.entry?.[0];
    const messagingText =
      entry?.messaging?.[0]?.message?.text ||
      entry?.changes?.[0]?.value?.messages?.[0]?.text?.body;

    if (!messagingText) {
      return NextResponse.json({ status: 'ignored_non_text' });
    }

    const channel = payload.object === 'whatsapp_business_account' ? 'whatsapp' : 'messenger';
    const result = await processCustomerMessage({
      channel,
      message: String(messagingText),
    });

    return NextResponse.json({
      status: 'processed',
      channel,
      reply: result.reply,
      orderCreated: result.createdOrder?.orderCode || null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Webhook error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
