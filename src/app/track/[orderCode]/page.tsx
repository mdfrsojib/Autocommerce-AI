import Link from 'next/link';
import { CheckCircle2, Package, Truck, ArrowLeft } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { formatBDT, maskPhone } from '@/lib/i18n';
import { getStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function TrackOrderDetailPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = await params;
  const state = getStore();
  const order = state.orders.find((o) => o.orderCode.toLowerCase() === orderCode.toLowerCase());

  const steps = ['confirmed', 'booked', 'picked', 'in_transit', 'delivered'];
  const currentIdx = order ? Math.max(0, steps.indexOf(order.status)) : -1;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-12">
        <Link href="/track" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 mb-4">
          <ArrowLeft className="h-4 w-4" /> Track another order
        </Link>

        {!order ? (
          <div className="rounded-2xl border border-rose-200 bg-white dark:bg-slate-900 p-8 text-center">
            <h1 className="text-xl font-bold">Order {orderCode} Not Found</h1>
            <p className="mt-2 text-sm text-slate-500">Please double-check your order code (e.g. AC-1001).</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs uppercase font-semibold text-slate-500">Order Tracking</div>
                <h1 className="text-2xl font-extrabold">{order.orderCode}</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Customer: {order.customerName} • Phone: {maskPhone(order.customerPhone)} • {order.district}
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Courier & Tracking ID</div>
                <div className="font-mono font-bold text-emerald-600">
                  {(order.courier || 'steadfast').toUpperCase()} • {order.trackingId || 'Pending'}
                </div>
                <div className="text-xs font-semibold mt-0.5">Total: {formatBDT(order.total)} ({order.paymentMethod.toUpperCase()})</div>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h2 className="text-sm font-bold mb-4">Delivery Timeline</h2>
              <div className="grid grid-cols-5 gap-2">
                {steps.map((st, idx) => {
                  const done = idx <= currentIdx && order.status !== 'returned' && order.status !== 'cancelled';
                  return (
                    <div key={st} className="text-center">
                      <div
                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                          done
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-400'
                        }`}
                      >
                        {idx === steps.length - 1 ? <CheckCircle2 className="h-4 w-4" /> : idx >= 2 ? <Truck className="h-4 w-4" /> : <Package className="h-4 w-4" />}
                      </div>
                      <div className={`mt-1.5 text-[11px] font-semibold capitalize ${done ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {st.replace('_', ' ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4">
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Items</h3>
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between text-sm">
                  <span>
                    {it.productName} ({it.color}, {it.size}) × {it.qty}
                  </span>
                  <span className="font-semibold">{formatBDT(it.unitPrice * it.qty)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
