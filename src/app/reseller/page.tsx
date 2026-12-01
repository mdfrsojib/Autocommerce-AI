import Link from 'next/link';
import { Users, Share2, Wallet } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { formatBDT, maskPhone } from '@/lib/i18n';
import { getStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function ResellerPortalPage() {
  const state = getStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-7 w-7 text-emerald-600" /> Reseller Demonstration Portal
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Resellers promote Rakib Fashion House products with unique referral links and earn automatic commissions on confirmed orders.
            </p>
          </div>
          <Link href="/shop" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
            Browse Assignable Products
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {state.resellers.map((r) => (
            <div key={r.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">{r.name}</h2>
                <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {r.commissionPct}% Comm.
                </span>
              </div>
              <div className="text-xs text-slate-500">Phone: {maskPhone(r.phone)}</div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs flex items-center justify-between">
                <span className="font-mono">/shop?ref={r.referralCode}</span>
                <Share2 className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-500">Total Earned</div>
                  <div className="font-bold text-emerald-600">{formatBDT(r.totalEarned)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1"><Wallet className="h-3 w-3" /> Available</div>
                  <div className="font-bold">{formatBDT(r.balance)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
