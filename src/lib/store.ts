import fs from 'fs';
import path from 'path';
import { createSeedState } from './seed';
import {
  AiAgentRun,
  AuditLog,
  Channel,
  CourierProviderName,
  Customer,
  Order,
  OrderStatus,
  PaymentMethod,
  StoreState,
} from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

declare global {
  var __autocommerceStore: StoreState | undefined;
}

function loadStoreFromDisk(): StoreState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw) as StoreState;
    }
  } catch {
    // Fallback to fresh seed if disk file is unreadable
  }
  const seeded = createSeedState();
  saveStoreToDisk(seeded);
  return seeded;
}

function saveStoreToDisk(state: StoreState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // On read-only serverless filesystems (e.g. Vercel), keep in-memory state
  }
}

export function getStore(): StoreState {
  if (!global.__autocommerceStore) {
    global.__autocommerceStore = loadStoreFromDisk();
  }
  return global.__autocommerceStore;
}

export function persistStore(state: StoreState): void {
  global.__autocommerceStore = state;
  saveStoreToDisk(state);
}

export function resetStore(): StoreState {
  const fresh = createSeedState();
  persistStore(fresh);
  return fresh;
}

export function normalizeBanglaDigits(input: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return input.replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
}

export function isValidBdPhone(phone: string): boolean {
  const clean = normalizeBanglaDigits(phone).replace(/[\s\-+]/g, '').replace(/^88/, '');
  return /^01[3-9]\d{8}$/.test(clean);
}

export function normalizeBdPhone(phone: string): string {
  const clean = normalizeBanglaDigits(phone).replace(/[\s\-+]/g, '').replace(/^88/, '');
  return clean;
}

export function calculateDeliveryCharge(district: string, state: StoreState): number {
  const d = district.toLowerCase();
  if (d.includes('dhaka') || d.includes('ঢাকা') || d.includes('savar') || d.includes('সাভার')) {
    return state.shop.deliveryChargeInsideDhaka;
  }
  return state.shop.deliveryChargeOutsideDhaka;
}

export function appendAuditLog(
  state: StoreState,
  entry: Omit<AuditLog, 'id' | 'createdAt'>
): AuditLog {
  const log: AuditLog = {
    ...entry,
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  state.auditLogs.unshift(log);
  return log;
}

export function appendAgentRun(
  state: StoreState,
  run: Omit<AiAgentRun, 'id' | 'createdAt'>
): AiAgentRun {
  const record: AiAgentRun = {
    ...run,
    id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  state.aiAgentRuns.unshift(record);
  return record;
}

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  address: string;
  district: string;
  variantId: string;
  qty: number;
  channel: Channel;
  paymentMethod: PaymentMethod;
  conversationId?: string;
  resellerCode?: string;
  idempotencyKey?: string;
  aiConfidence?: number;
}

export function createConfirmedOrder(input: CreateOrderInput): {
  order: Order;
  isDuplicate: boolean;
  duplicateOfCode?: string;
} {
  const state = getStore();
  const cleanPhone = normalizeBdPhone(input.phone);
  const idemKey =
    input.idempotencyKey ||
    `idem-${cleanPhone}-${input.variantId}-${input.qty}-${Math.floor(Date.now() / 10000)}`;

  // Idempotency guard
  const existingIdem = state.orders.find((o) => o.idempotencyKey === idemKey);
  if (existingIdem) {
    return { order: existingIdem, isDuplicate: false };
  }

  // Locate product and variant
  let foundProduct = null;
  let foundVariant = null;
  for (const p of state.products) {
    const v = p.variants.find((vr) => vr.id === input.variantId);
    if (v) {
      foundProduct = p;
      foundVariant = v;
      break;
    }
  }
  if (!foundProduct || !foundVariant) {
    throw new Error('Selected product variant not found');
  }
  if (foundVariant.stockQty < input.qty) {
    throw new Error(`Insufficient stock: only ${foundVariant.stockQty} left`);
  }

  // Duplicate detection: same phone + same variant within last 24h
  const now = Date.now();
  const dupOrder = state.orders.find((o) => {
    const within24h = now - new Date(o.createdAt).getTime() < 24 * 60 * 60 * 1000;
    const samePhone = o.customerPhone === cleanPhone;
    const sameVariant = o.items.some((it) => it.variantId === input.variantId);
    return within24h && samePhone && sameVariant && o.status !== 'cancelled';
  });

  // Find or create customer
  let customer: Customer | undefined = state.customers.find((c) => c.phone === cleanPhone);
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      shopId: state.shop.id,
      name: input.customerName,
      phone: cleanPhone,
      address: input.address,
      district: input.district,
      area: input.address.split(',')[0] || input.district,
      channel: input.channel,
      totalOrders: 0,
      totalReturns: 0,
      riskScore: 12,
      memory: {
        preferredColor: foundVariant.color,
        preferredSize: foundVariant.size,
        language: 'bn',
      },
      createdAt: new Date().toISOString(),
    };
    state.customers.unshift(customer);
  } else {
    customer.address = input.address;
    customer.district = input.district;
    customer.memory = {
      ...customer.memory,
      preferredColor: foundVariant.color,
      preferredSize: foundVariant.size,
    };
  }
  customer.totalOrders += 1;

  // Reseller lookup
  const reseller = input.resellerCode
    ? state.resellers.find((r) => r.referralCode.toLowerCase() === input.resellerCode?.toLowerCase())
    : undefined;

  // Backend-only financial calculation (AI never sets prices)
  const deliveryCharge = calculateDeliveryCharge(input.district, state);
  const subtotal = foundProduct.sellPrice * input.qty;
  const total = subtotal + deliveryCharge;
  const cogs = foundProduct.costPrice * input.qty;

  // Atomic stock deduction
  foundVariant.stockQty -= input.qty;

  const orderCode = `AC-${state.nextOrderSeq}`;
  state.nextOrderSeq += 1;

  const order: Order = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    orderCode,
    shopId: state.shop.id,
    customerId: customer.id,
    customerName: input.customerName,
    customerPhone: cleanPhone,
    customerAddress: input.address,
    district: input.district,
    conversationId: input.conversationId,
    resellerId: reseller?.id,
    channel: input.channel,
    status: 'confirmed',
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === 'cod' ? 'cod_pending' : 'unpaid',
    subtotal,
    deliveryCharge,
    discount: 0,
    total,
    cogs,
    idempotencyKey: idemKey,
    duplicateOf: dupOrder?.id,
    aiConfidence: input.aiConfidence ?? 0.96,
    items: [
      {
        id: `item-${Date.now()}`,
        variantId: foundVariant.id,
        productId: foundProduct.id,
        productName: foundProduct.nameEn,
        sku: foundProduct.sku,
        color: foundVariant.color,
        size: foundVariant.size,
        qty: input.qty,
        unitPrice: foundProduct.sellPrice,
        unitCost: foundProduct.costPrice,
      },
    ],
    confirmedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  state.orders.unshift(order);

  // Ledger entry
  state.ledger.unshift({
    id: `led-${Date.now()}`,
    orderId: order.id,
    orderCode: order.orderCode,
    type: 'expected',
    amount: total,
    reference: `Order ${order.orderCode} confirmed`,
    createdAt: new Date().toISOString(),
  });

  if (reseller) {
    const commission = Math.round((subtotal * reseller.commissionPct) / 100);
    reseller.balance += commission;
    reseller.totalEarned += commission;
    reseller.totalOrders += 1;
    state.ledger.unshift({
      id: `led-res-${Date.now()}`,
      orderId: order.id,
      orderCode: order.orderCode,
      type: 'reseller_commission',
      amount: commission,
      reference: `Reseller ${reseller.referralCode} (${reseller.commissionPct}%)`,
      createdAt: new Date().toISOString(),
    });
  }

  appendAuditLog(state, {
    actorType: 'ai_agent',
    actorName: 'Fulfillment Agent',
    action: 'order.created',
    entity: 'order',
    entityId: order.orderCode,
    summary: `Created order ${order.orderCode} (${foundProduct.nameEn} x${input.qty}, total ৳${total})${
      dupOrder ? ` [DUPLICATE WARNING: similar to ${dupOrder.orderCode}]` : ''
    }`,
  });

  persistStore(state);
  return {
    order,
    isDuplicate: Boolean(dupOrder),
    duplicateOfCode: dupOrder?.orderCode,
  };
}

export function updateOrderStatus(orderId: string, status: OrderStatus, actor = 'Seller'): Order | null {
  const state = getStore();
  const order = state.orders.find((o) => o.id === orderId || o.orderCode === orderId);
  if (!order) return null;

  const prev = order.status;
  order.status = status;

  if (status === 'delivered' && order.paymentStatus === 'cod_pending') {
    order.paymentStatus = 'collected';
    state.ledger.unshift({
      id: `led-col-${Date.now()}`,
      orderId: order.id,
      orderCode: order.orderCode,
      type: 'cod_collected',
      amount: order.total,
      reference: `COD collected for ${order.orderCode}`,
      createdAt: new Date().toISOString(),
    });
  } else if (status === 'returned') {
    order.paymentStatus = 'refunded';
  }

  appendAuditLog(state, {
    actorType: 'user',
    actorName: actor,
    action: 'order.status_updated',
    entity: 'order',
    entityId: order.orderCode,
    summary: `Status changed from ${prev} to ${status}`,
  });

  persistStore(state);
  return order;
}

export function bookOrderWithCourier(
  orderId: string,
  courier: CourierProviderName = 'steadfast'
): { order: Order; trackingId: string; consignmentId: string; isSandbox: boolean } {
  const state = getStore();
  const order = state.orders.find((o) => o.id === orderId || o.orderCode === orderId);
  if (!order) throw new Error('Order not found');

  const idemKey = `cb-idem-${order.orderCode}-${courier}`;
  const existing = state.courierBookings.find((cb) => cb.idempotencyKey === idemKey);
  if (existing && order.trackingId) {
    return {
      order,
      trackingId: existing.trackingId,
      consignmentId: existing.consignmentId,
      isSandbox: existing.isSandbox,
    };
  }

  const prefix = courier === 'steadfast' ? 'SF' : 'PT';
  const trackingId = `${prefix}-${Math.floor(770200 + Math.random() * 89999)}`;
  const consignmentId = `CN-${Math.floor(10000 + Math.random() * 89999)}`;

  order.courier = courier;
  order.trackingId = trackingId;
  order.courierConsignmentId = consignmentId;
  order.status = 'booked';

  state.courierBookings.unshift({
    id: `cb-${Date.now()}`,
    orderId: order.id,
    orderCode: order.orderCode,
    courier,
    trackingId,
    consignmentId,
    status: 'booked',
    attempts: 1,
    isSandbox: true,
    idempotencyKey: idemKey,
    createdAt: new Date().toISOString(),
  });

  appendAuditLog(state, {
    actorType: 'ai_agent',
    actorName: 'Fulfillment Agent',
    action: 'courier.booked',
    entity: 'courier_booking',
    entityId: trackingId,
    summary: `Booked ${order.orderCode} with ${courier} (Sandbox) — Tracking ${trackingId}`,
  });

  persistStore(state);
  return { order, trackingId, consignmentId, isSandbox: true };
}
