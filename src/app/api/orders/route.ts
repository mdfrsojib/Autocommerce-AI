import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { extractOrderFromText } from '@/lib/ai-agents';
import {
  bookOrderWithCourier,
  createConfirmedOrder,
  getStore,
  persistStore,
  updateOrderStatus,
} from '@/lib/store';
import { CourierProviderName, OrderStatus } from '@/lib/types';

const createSchema = z.object({
  customerName: z.string().min(1),
  phone: z.string().min(8),
  address: z.string().min(2),
  district: z.string().default('Dhaka'),
  variantId: z.string().min(1),
  qty: z.number().int().min(1).max(50),
  channel: z.enum(['messenger', 'whatsapp', 'web', 'live']).default('web'),
  paymentMethod: z.enum(['cod', 'bkash', 'nagad', 'bank']).default('cod'),
  resellerCode: z.string().optional(),
  autoBookCourier: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('orderCode');
  const state = getStore();
  if (code) {
    const order = state.orders.find((o) => o.orderCode.toLowerCase() === code.toLowerCase());
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    return NextResponse.json({ order });
  }
  return NextResponse.json({ orders: state.orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Paste-to-Order extraction mode
    if (body.mode === 'extract_bulk' && typeof body.text === 'string') {
      const state = getStore();
      const lines = body.text
        .split(/\n+/)
        .map((l: string) => l.trim())
        .filter((l: string) => l.length > 5);
      const extracted = lines.map((line: string) => ({
        raw: line,
        ...extractOrderFromText(line, state),
      }));
      return NextResponse.json({ extracted });
    }

    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order payload', details: parsed.error.flatten() }, { status: 400 });
    }

    const res = createConfirmedOrder(parsed.data);
    let booking = null;
    if (parsed.data.autoBookCourier) {
      booking = bookOrderWithCourier(res.order.id, 'steadfast');
    }

    return NextResponse.json({
      order: res.order,
      isDuplicate: res.isDuplicate,
      duplicateOfCode: res.duplicateOfCode,
      booking,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create order';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      orderId?: string;
      orderIds?: string[];
      status?: OrderStatus;
      action?: 'book_courier' | 'update_status' | 'human_reply';
      courier?: CourierProviderName;
      conversationId?: string;
      message?: string;
    };

    if (body.action === 'human_reply' && body.conversationId && body.message) {
      const state = getStore();
      const conv = state.conversations.find((c) => c.id === body.conversationId);
      if (!conv) return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      conv.messages.push({
        id: `msg-${Date.now()}-h`,
        conversationId: conv.id,
        sender: 'human',
        content: body.message,
        isAi: false,
        createdAt: new Date().toISOString(),
      });
      conv.status = 'needs_human';
      conv.lastMessageAt = new Date().toISOString();
      persistStore(state);
      return NextResponse.json({ ok: true, conversation: conv });
    }

    if (body.action === 'book_courier') {
      const ids = body.orderIds || (body.orderId ? [body.orderId] : []);
      const results = ids.map((id) => bookOrderWithCourier(id, body.courier || 'steadfast'));
      return NextResponse.json({ ok: true, results });
    }

    if (body.orderId && body.status) {
      const updated = updateOrderStatus(body.orderId, body.status);
      if (!updated) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      return NextResponse.json({ ok: true, order: updated });
    }

    return NextResponse.json({ error: 'Invalid PATCH payload' }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Update failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
