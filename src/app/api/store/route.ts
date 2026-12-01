import { NextRequest, NextResponse } from 'next/server';
import { computeFinanceSummary, generateInsightsReport } from '@/lib/ai-agents';
import { maskPhone } from '@/lib/i18n';
import { getStore, persistStore, resetStore } from '@/lib/store';

export async function GET(req: NextRequest) {
  const role = req.nextUrl.searchParams.get('role') || 'owner';
  const state = getStore();
  const finance = computeFinanceSummary(state);
  const insights = generateInsightsReport(state);

  // Mask PII for non-owner roles
  const shouldMask = role === 'moderator' || role === 'reseller' || role === 'public';
  const customers = shouldMask
    ? state.customers.map((c) => ({ ...c, phone: maskPhone(c.phone) }))
    : state.customers;
  const orders = shouldMask
    ? state.orders.map((o) => ({ ...o, customerPhone: maskPhone(o.customerPhone) }))
    : state.orders;

  return NextResponse.json({
    ...state,
    customers,
    orders,
    finance,
    insights,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { action?: string; ruleId?: string; kbId?: string; title?: string; content?: string; type?: 'faq' | 'policy' | 'delivery_zone' | 'tone' };
  if (body.action === 'reset') {
    const fresh = resetStore();
    return NextResponse.json({ ok: true, shop: fresh.shop });
  }
  const state = getStore();
  if (body.action === 'toggle_rule' && body.ruleId) {
    const rule = state.automationRules.find((r) => r.id === body.ruleId);
    if (rule) {
      rule.enabled = !rule.enabled;
      persistStore(state);
    }
    return NextResponse.json({ ok: true, automationRules: state.automationRules });
  }
  if (body.action === 'add_kb' && body.title && body.content) {
    state.knowledgeBase.unshift({
      id: `kb-${Date.now()}`,
      shopId: state.shop.id,
      type: body.type || 'faq',
      title: body.title,
      content: body.content,
    });
    persistStore(state);
    return NextResponse.json({ ok: true, knowledgeBase: state.knowledgeBase });
  }
  return NextResponse.json({ ok: false, error: 'Unsupported action' }, { status: 400 });
}
