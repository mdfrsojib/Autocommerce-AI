'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { formatBDT } from '@/lib/i18n';
import { Product } from '@/lib/types';

export default function PublicShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/store?role=public')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
  }, []);

  const quickOrder = async (p: Product) => {
    const v = p.variants[0];
    if (!v) return;
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Storefront Guest',
        phone: '01719998877',
        address: 'Dhanmondi 27, Dhaka',
        district: 'Dhaka',
        variantId: v.id,
        qty: 1,
        channel: 'web',
        paymentMethod: 'cod',
        autoBookCourier: true,
      }),
    });
    const json = await res.json();
    if (json.order) {
      setOrderNotice(`Order ${json.order.orderCode} placed! Tracking: ${json.order.trackingId || 'Booked'}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShoppingBag className="h-7 w-7 text-emerald-600" /> Rakib Fashion House — Public Storefront
            </h1>
            <p className="text-sm text-slate-500 mt-1">All 12 seeded products with live inventory & 1-click AI order option.</p>
          </div>
          <Link href="/demo-user" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4" /> Order via AI Chat
          </Link>
        </div>

        {orderNotice && (
          <div className="mb-6 rounded-xl border border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 p-4 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            ✅ {orderNotice}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => {
            const stock = p.variants.reduce((s, v) => s + v.stockQty, 0);
            return (
              <div key={p.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="aspect-square rounded-xl bg-emerald-950 text-emerald-200 flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-xs font-mono uppercase tracking-widest opacity-70">{p.sku}</span>
                    <span className="mt-1 font-bold text-lg">{p.nameEn}</span>
                    <span className="text-xs mt-1 opacity-80">{p.nameBn}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-emerald-600">{formatBDT(p.sellPrice)}</span>
                    <span className="text-xs text-slate-500">{stock} left</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{p.description}</p>
                </div>
                <button
                  onClick={() => quickOrder(p)}
                  className="mt-4 w-full rounded-xl bg-slate-900 dark:bg-emerald-600 py-2 text-xs font-bold text-white hover:opacity-90"
                >
                  Quick Order (COD)
                </button>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
