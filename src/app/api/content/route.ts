import { NextRequest, NextResponse } from 'next/server';
import { generateMarketingContent } from '@/lib/ai-agents';
import { getStore } from '@/lib/store';

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { productId?: string; tone?: 'casual' | 'premium' | 'offer' };
  const state = getStore();
  const product = state.products.find((p) => p.id === body.productId) || state.products[0];
  const content = generateMarketingContent(product, body.tone || 'casual');
  return NextResponse.json({ product, content });
}
