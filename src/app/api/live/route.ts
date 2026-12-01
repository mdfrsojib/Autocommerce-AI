import { NextRequest, NextResponse } from 'next/server';
import { extractOrderFromText } from '@/lib/ai-agents';
import { appendAgentRun, getStore, persistStore } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      commenter: string;
      comment: string;
    };
    const state = getStore();
    const session = state.liveSessions.find((s) => s.id === (body.sessionId || 'live-1')) || state.liveSessions[0];
    if (!session) return NextResponse.json({ error: 'No live session found' }, { status: 404 });

    const extracted = extractOrderFromText(body.comment, state);
    const isPriceQuery = /দাম|koto|price/i.test(body.comment);
    const intent = extracted.sku ? 'order' : isPriceQuery ? 'price_inquiry' : 'other';

    const matchedProduct = extracted.sku
      ? state.products.find((p) => p.sku === extracted.sku)
      : undefined;

    let aiReply = '';
    if (intent === 'order' && matchedProduct) {
      aiReply = `🤖 AI Reply to ${body.commenter}: জি! ${matchedProduct.nameBn} (${extracted.size || 'L'}) × ${
        extracted.qty || 1
      }টি ড্রাফট অর্ডার করা হয়েছে (৳${matchedProduct.sellPrice * (extracted.qty || 1)})। অনুগ্রহ করে ইনবক্সে ঠিকানা দিন।`;
    } else if (isPriceQuery) {
      aiReply = `🤖 AI Reply to ${body.commenter}: আমাদের টি-শার্ট ৬০০ টাকা, পোলো ৮৫০ টাকা এবং পাঞ্জাবি ১,৬৫০ টাকা!`;
    } else {
      aiReply = `🤖 AI Reply to ${body.commenter}: ধন্যবাদ! অর্ডার করতে প্রোডাক্ট কোড, সাইজ এবং পরিমাণ লিখুন (যেমন: AC12 L 2ta)।`;
    }

    const liveComment = {
      id: `lc-${Date.now()}`,
      sessionId: session.id,
      commenter: body.commenter || 'Viewer',
      comment: body.comment,
      parsed: {
        sku: extracted.sku,
        size: extracted.size,
        qty: extracted.qty,
        intent: intent as 'order' | 'price_inquiry' | 'other',
      },
      aiReply,
      createdAt: new Date().toISOString(),
    };

    session.comments.unshift(liveComment);
    appendAgentRun(state, {
      agentName: 'Live Selling Agent',
      input: `${body.commenter}: ${body.comment}`,
      output: aiReply,
      toolCalls: ['parse_live_comment', 'check_stock'],
      confidence: extracted.confidence,
      latencyMs: 180,
      tokens: 130,
      status: 'success',
      humanOverride: false,
    });
    persistStore(state);

    return NextResponse.json({ comment: liveComment });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Live comment parse failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
