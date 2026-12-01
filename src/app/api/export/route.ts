import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get('format') || 'csv';
  const state = getStore();

  if (format === 'json') {
    return new NextResponse(JSON.stringify(state, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="autocommerce-shop-export.json"',
      },
    });
  }

  const header = [
    'OrderCode',
    'Date',
    'Customer',
    'Phone',
    'District',
    'Channel',
    'Items',
    'Subtotal',
    'DeliveryCharge',
    'Total',
    'PaymentMethod',
    'PaymentStatus',
    'Courier',
    'TrackingID',
    'Status',
  ].join(',');

  const rows = state.orders.map((o) => {
    const itemsStr = o.items.map((i) => `${i.sku} ${i.color} ${i.size} x${i.qty}`).join(' | ');
    return [
      o.orderCode,
      o.createdAt,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.customerPhone,
      o.district,
      o.channel,
      `"${itemsStr}"`,
      o.subtotal,
      o.deliveryCharge,
      o.total,
      o.paymentMethod,
      o.paymentStatus,
      o.courier || '',
      o.trackingId || '',
      o.status,
    ].join(',');
  });

  const csv = [header, ...rows].join('\n');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="autocommerce-orders.csv"',
    },
  });
}
