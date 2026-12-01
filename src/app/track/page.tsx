'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Truck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function TrackLookupPage() {
  const [code, setCode] = useState('AC-1001');
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm text-center">
          <Truck className="h-10 w-10 text-emerald-600 mx-auto" />
          <h1 className="mt-3 text-2xl font-bold">Track Your Order</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your AutoCommerce Order ID (e.g. AC-1001 or your newly placed AC-1061)</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim()) router.push(`/track/${code.trim().toUpperCase()}`);
            }}
            className="mt-6 flex gap-2"
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="AC-1001"
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-mono uppercase"
            />
            <button className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 flex items-center gap-1.5">
              <Search className="h-4 w-4" /> Track
            </button>
          </form>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
