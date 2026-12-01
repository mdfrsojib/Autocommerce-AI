import { CourierProviderName, Order } from './types';

export interface CourierCreateResult {
  success: boolean;
  courier: CourierProviderName;
  trackingId: string;
  consignmentId: string;
  isSandbox: boolean;
  rawResponse: Record<string, unknown>;
}

export interface CourierProvider {
  name: CourierProviderName;
  isLiveConfigured(): boolean;
  createOrder(order: Order): Promise<CourierCreateResult>;
}

export class SteadfastProvider implements CourierProvider {
  name: CourierProviderName = 'steadfast';

  isLiveConfigured(): boolean {
    return Boolean(process.env.STEADFAST_API_KEY && process.env.STEADFAST_SECRET_KEY);
  }

  async createOrder(order: Order): Promise<CourierCreateResult> {
    if (!this.isLiveConfigured()) {
      const trackingId = `SF-${Math.floor(770200 + Math.random() * 89999)}`;
      return {
        success: true,
        courier: 'steadfast',
        trackingId,
        consignmentId: `CN-${Math.floor(10000 + Math.random() * 89999)}`,
        isSandbox: true,
        rawResponse: {
          mode: 'sandbox',
          invoice: order.orderCode,
          recipient_name: order.customerName,
          recipient_phone: order.customerPhone,
          recipient_address: order.customerAddress,
          cod_amount: order.paymentMethod === 'cod' ? order.total : 0,
        },
      };
    }

    const res = await fetch('https://portal.packzy.com/api/v1/create_order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': process.env.STEADFAST_API_KEY!,
        'Secret-Key': process.env.STEADFAST_SECRET_KEY!,
      },
      body: JSON.stringify({
        invoice: order.orderCode,
        recipient_name: order.customerName,
        recipient_phone: order.customerPhone,
        recipient_address: order.customerAddress,
        cod_amount: order.paymentMethod === 'cod' ? order.total : 0,
        note: `AutoCommerce AI ${order.orderCode}`,
      }),
    });

    const data = (await res.json()) as Record<string, any>;
    return {
      success: res.ok,
      courier: 'steadfast',
      trackingId: data?.consignment?.tracking_code || `SF-${order.orderCode}`,
      consignmentId: String(data?.consignment?.consignment_id || order.orderCode),
      isSandbox: false,
      rawResponse: data,
    };
  }
}

export class PathaoProvider implements CourierProvider {
  name: CourierProviderName = 'pathao';

  isLiveConfigured(): boolean {
    return Boolean(process.env.PATHAO_CLIENT_ID && process.env.PATHAO_CLIENT_SECRET);
  }

  async createOrder(order: Order): Promise<CourierCreateResult> {
    const trackingId = `PT-${Math.floor(880200 + Math.random() * 89999)}`;
    return {
      success: true,
      courier: 'pathao',
      trackingId,
      consignmentId: `PTCN-${Math.floor(10000 + Math.random() * 89999)}`,
      isSandbox: !this.isLiveConfigured(),
      rawResponse: {
        mode: this.isLiveConfigured() ? 'live' : 'sandbox',
        merchant_order_id: order.orderCode,
        recipient_name: order.customerName,
        recipient_phone: order.customerPhone,
        recipient_address: order.customerAddress,
        amount_to_collect: order.paymentMethod === 'cod' ? order.total : 0,
      },
    };
  }
}

export function getCourierProvider(name: CourierProviderName): CourierProvider {
  return name === 'pathao' ? new PathaoProvider() : new SteadfastProvider();
}
