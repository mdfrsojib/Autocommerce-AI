import Link from 'next/link';
import { Shield, Server, Users, Activity } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { getStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function AdminOverviewPage() {
  const state = getStore();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="h-7 w-7 text-emerald-600" /> Platform Administration Overview
            </h1>
            <p className="text-sm text-slate-500 mt-1">Multi-tenant SaaS monitoring, RBAC permissions, and system health.</p>
          </div>
          <Link href="/demo-admin" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
            Open Seller Demo Workspace
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: 'Active Tenants', val: '1 (Demo Shop)', icon: Server },
            { label: 'Orders Processed', val: String(state.orders.length), icon: Activity },
            { label: 'AI Agent Runs', val: String(state.aiAgentRuns.length), icon: Users },
            { label: 'Audit Entries', val: String(state.auditLogs.length), icon: Shield },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <c.icon className="h-5 w-5 text-emerald-600" />
              <div className="mt-2 text-xs text-slate-500 uppercase font-semibold">{c.label}</div>
              <div className="text-2xl font-extrabold mt-1">{c.val}</div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-x-auto">
          <h2 className="font-bold text-lg mb-4">Role-Based Access Control (RBAC) Matrix</h2>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Role</th>
                <th className="p-3">Orders & Courier</th>
                <th className="p-3">Customer PII</th>
                <th className="p-3">Financial Ledger</th>
                <th className="p-3">API Secrets & Settings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr><td className="p-3 font-bold">Business Owner</td><td className="p-3">Full Read/Write</td><td className="p-3">Unmasked</td><td className="p-3">Full Access</td><td className="p-3">Full Access</td></tr>
              <tr><td className="p-3 font-bold">Moderator / Staff</td><td className="p-3">Inbox + Review</td><td className="p-3">Masked (01712***789)</td><td className="p-3">No Access</td><td className="p-3">No Access</td></tr>
              <tr><td className="p-3 font-bold">Reseller</td><td className="p-3">Own Referral Orders</td><td className="p-3">Masked</td><td className="p-3">Own Commission Only</td><td className="p-3">No Access</td></tr>
              <tr><td className="p-3 font-bold">Customer</td><td className="p-3">Own Tracking Only</td><td className="p-3">Own Data Only</td><td className="p-3">No Access</td><td className="p-3">No Access</td></tr>
            </tbody>
          </table>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
