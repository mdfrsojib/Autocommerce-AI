export type Role = 'owner' | 'moderator' | 'reseller' | 'customer';
export type Channel = 'messenger' | 'whatsapp' | 'web' | 'live';
export type OrderStatus =
  | 'draft'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'booked'
  | 'picked'
  | 'in_transit'
  | 'delivered'
  | 'returned'
  | 'cancelled';
export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'bank';
export type PaymentStatus = 'unpaid' | 'cod_pending' | 'collected' | 'settled' | 'refunded';
export type CourierProviderName = 'steadfast' | 'pathao';
export type IntegrationStatus = 'connected' | 'sandbox' | 'configuration_required' | 'failed';

export interface Shop {
  id: string;
  name: string;
  slug: string;
  defaultCourier: CourierProviderName;
  deliveryChargeInsideDhaka: number;
  deliveryChargeOutsideDhaka: number;
  isDemo: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  color: string;
  size: string;
  stockQty: number;
  lowStockThreshold: number;
}

export interface Product {
  id: string;
  shopId: string;
  sku: string;
  nameEn: string;
  nameBn: string;
  description: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  imageUrl: string;
  active: boolean;
  variants: ProductVariant[];
}

export interface Customer {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  address: string;
  district: string;
  area: string;
  channel: Channel;
  totalOrders: number;
  totalReturns: number;
  riskScore: number;
  memory: {
    preferredSize?: string;
    preferredColor?: string;
    language?: 'bn' | 'en' | 'banglish';
    notes?: string;
  };
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: 'customer' | 'ai' | 'human';
  content: string;
  isAi: boolean;
  extracted?: Record<string, unknown>;
  createdAt: string;
}

export interface Conversation {
  id: string;
  shopId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  channel: Channel;
  status: 'ai_active' | 'needs_human' | 'closed';
  language: 'bn' | 'en' | 'banglish';
  lastMessageAt: string;
  messages: Message[];
  pendingDraft?: {
    productId?: string;
    variantId?: string;
    productName?: string;
    color?: string;
    size?: string;
    qty?: number;
    customerName?: string;
    phone?: string;
    address?: string;
    district?: string;
    paymentMethod?: PaymentMethod;
    awaitingConfirmation?: boolean;
  };
}

export interface OrderItem {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  color: string;
  size: string;
  qty: number;
  unitPrice: number;
  unitCost: number;
}

export interface Order {
  id: string;
  orderCode: string;
  shopId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  district: string;
  conversationId?: string;
  resellerId?: string;
  channel: Channel;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  cogs: number;
  courier?: CourierProviderName;
  trackingId?: string;
  courierConsignmentId?: string;
  idempotencyKey: string;
  duplicateOf?: string;
  aiConfidence: number;
  items: OrderItem[];
  confirmedAt?: string;
  createdAt: string;
}

export interface CourierBooking {
  id: string;
  orderId: string;
  orderCode: string;
  courier: CourierProviderName;
  trackingId: string;
  consignmentId: string;
  status: string;
  attempts: number;
  isSandbox: boolean;
  idempotencyKey: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  orderId?: string;
  orderCode?: string;
  type: 'expected' | 'cod_collected' | 'courier_fee' | 'settled' | 'refund' | 'expense' | 'reseller_commission';
  amount: number;
  reference: string;
  createdAt: string;
}

export interface Reseller {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  commissionPct: number;
  referralCode: string;
  balance: number;
  totalEarned: number;
  totalOrders: number;
}

export interface LiveComment {
  id: string;
  sessionId: string;
  commenter: string;
  comment: string;
  parsed?: {
    sku?: string;
    size?: string;
    qty?: number;
    intent: 'order' | 'price_inquiry' | 'other';
  };
  aiReply: string;
  orderId?: string;
  orderCode?: string;
  createdAt: string;
}

export interface LiveSession {
  id: string;
  shopId: string;
  title: string;
  status: 'live' | 'ended';
  startedAt: string;
  comments: LiveComment[];
}

export interface KnowledgeEntry {
  id: string;
  shopId: string;
  type: 'faq' | 'policy' | 'delivery_zone' | 'tone';
  title: string;
  content: string;
}

export interface AutomationRule {
  id: string;
  shopId: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface AiAgentRun {
  id: string;
  agentName: string;
  input: string;
  output: string;
  toolCalls: string[];
  confidence: number;
  latencyMs: number;
  tokens: number;
  status: 'success' | 'escalated' | 'fallback';
  humanOverride: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorType: 'user' | 'ai_agent' | 'system';
  actorName: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface IntegrationSetting {
  provider: 'steadfast' | 'pathao' | 'messenger' | 'whatsapp' | 'google_sheets' | 'bkash' | 'nagad';
  label: string;
  status: IntegrationStatus;
  modeNote: string;
  lastCheckedAt: string;
}

export interface StoreState {
  shop: Shop;
  nextOrderSeq: number;
  products: Product[];
  customers: Customer[];
  conversations: Conversation[];
  orders: Order[];
  courierBookings: CourierBooking[];
  ledger: LedgerEntry[];
  resellers: Reseller[];
  liveSessions: LiveSession[];
  knowledgeBase: KnowledgeEntry[];
  automationRules: AutomationRule[];
  aiAgentRuns: AiAgentRun[];
  auditLogs: AuditLog[];
  integrations: IntegrationSetting[];
}
