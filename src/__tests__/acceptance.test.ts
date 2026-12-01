import { describe, expect, it, beforeEach } from 'vitest';
import { extractOrderFromText, processCustomerMessage, computeFinanceSummary } from '@/lib/ai-agents';
import { getStore, resetStore } from '@/lib/store';

describe('AutoCommerce AI — End-to-End Acceptance & Core Logic', () => {
  beforeEach(() => {
    resetStore();
  });

  it('extracts Bangla & Banglish order details with Bangla digit normalization', () => {
    const state = getStore();
    const extracted = extractOrderFromText(
      'ভাই কালো ২টা টিশার্ট L সাইজ, নাম রাকিব, সাভার ঢাকা, ০১৭১২৩৪৫৬৭৮',
      state
    );
    expect(extracted.sku).toBe('AC12');
    expect(extracted.color).toBe('Black');
    expect(extracted.size).toBe('L');
    expect(extracted.qty).toBe(2);
    expect(extracted.phone).toBe('01712345678');
    expect(extracted.district).toBe('Dhaka');
    expect(extracted.confidence).toBeGreaterThan(0.85);
  });

  it('completes the full /demo-user acceptance flow: inquiry -> info -> confirm -> order + stock + courier + duplicate detection', async () => {
    const beforeState = getStore();
    const blackXl = beforeState.products
      .find((p) => p.sku === 'AC12')!
      .variants.find((v) => v.color === 'Black' && v.size === 'XL')!;
    const initialStock = blackXl.stockQty;
    const initialOrderCount = beforeState.orders.length;

    // Step 1: Bangla inquiry
    const turn1 = await processCustomerMessage({
      channel: 'messenger',
      message: 'ভাই কালো টিশার্ট আছে? XL ২টা লাগবে',
    });
    expect(turn1.reply).toContain('স্টকে আছে');
    expect(turn1.createdOrder).toBeUndefined();

    // Step 2: Customer info
    const turn2 = await processCustomerMessage({
      conversationId: turn1.conversation.id,
      channel: 'messenger',
      message: 'Rahim, 01712345678, Savar Dhaka',
    });
    expect(turn2.reply).toContain('৳1280');
    expect(turn2.reply).toContain('Confirm');

    // Step 3: Explicit confirmation
    const turn3 = await processCustomerMessage({
      conversationId: turn1.conversation.id,
      channel: 'messenger',
      message: 'Confirm',
    });
    expect(turn3.createdOrder).toBeDefined();
    expect(turn3.createdOrder?.orderCode).toBe('AC-1061');
    expect(turn3.createdOrder?.total).toBe(1280);
    expect(turn3.createdOrder?.trackingId).toMatch(/^SF-/);

    // Verify stock deducted atomically & order persisted
    const afterState = getStore();
    const updatedVariant = afterState.products
      .find((p) => p.sku === 'AC12')!
      .variants.find((v) => v.id === blackXl.id)!;
    expect(updatedVariant.stockQty).toBe(initialStock - 2);
    expect(afterState.orders.length).toBe(initialOrderCount + 1);

    // Step 4: Duplicate detection on repeat order
    const dup1 = await processCustomerMessage({
      channel: 'messenger',
      message: 'ভাই কালো টিশার্ট আছে? XL ২টা লাগবে',
    });
    await processCustomerMessage({
      conversationId: dup1.conversation.id,
      channel: 'messenger',
      message: 'Rahim, 01712345678, Savar Dhaka',
    });
    const dupConfirm = await processCustomerMessage({
      conversationId: dup1.conversation.id,
      channel: 'messenger',
      message: 'Confirm',
    });
    expect(dupConfirm.isDuplicate).toBe(true);
    expect(dupConfirm.duplicateOfCode).toBe('AC-1061');
  });

  it('escalates refund/exchange requests to human moderator queue', async () => {
    const res = await processCustomerMessage({
      channel: 'whatsapp',
      message: 'আমার পার্সেল রিফান্ড করতে চাই',
    });
    expect(res.escalated).toBe(true);
    expect(res.conversation.status).toBe('needs_human');
  });

  it('computes financial summary accurately', () => {
    const state = getStore();
    const finance = computeFinanceSummary(state);
    expect(finance.expectedRevenue).toBeGreaterThan(0);
    expect(finance.netProfit).toBeGreaterThan(0);
  });
});
