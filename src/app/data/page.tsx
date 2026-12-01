import { Database, Download } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function DataGovernancePage() {
  const tables = [
    { name: 'shops', purpose: 'Tenant workspace, delivery charges, default courier' },
    { name: 'profiles', purpose: 'User roles (owner, moderator, reseller, customer)' },
    { name: 'products & product_variants', purpose: 'SKU, Bangla/English names, cost/sell prices, atomic stock' },
    { name: 'customers', purpose: 'Contact info, return history, risk score, long-term AI memory' },
    { name: 'conversations & messages', purpose: 'Omnichannel threads & short-term AI context' },
    { name: 'orders & order_items', purpose: 'Unique AC-1001 codes, idempotency_key, duplicate_of' },
    { name: 'courier_bookings', purpose: 'Idempotent Steadfast/Pathao booking logs & tracking IDs' },
    { name: 'payments_ledger', purpose: 'Expected, COD collected, courier fees, settled, net profit' },
    { name: 'audit_logs & ai_agent_runs', purpose: 'Append-only governance trail of every AI & human action' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Database className="h-7 w-7 text-emerald-600" /> Data Governance & Sovereignty
            </h1>
            <p className="text-sm text-slate-500 mt-1">Normalized PostgreSQL schema, retention policy, PII classification, and seller data ownership.</p>
          </div>
          <a href="/api/export?format=json" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
            <Download className="h-4 w-4" /> Export Full Shop Data (JSON)
          </a>
        </div>

        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 text-sm space-y-1">
          <div className="font-bold text-emerald-800 dark:text-emerald-300">Data Sovereignty Guarantee</div>
          <p>Sellers retain 100% ownership of all customer, order, and financial records. Customer conversations are never used to train external AI models. Full export is available anytime.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-bold text-base mb-3">Core Database Tables</h2>
            <ul className="space-y-2 text-sm">
              {tables.map((t) => (
                <li key={t.name} className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="font-mono font-bold text-emerald-600">{t.name}</span>
                  <div className="text-xs text-slate-500">{t.purpose}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-sm">
            <div>
              <h2 className="font-bold text-base">Retention Policy</h2>
              <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300 text-xs">
                <li>• Chat messages: 180 days active retention</li>
                <li>• Financial ledger & orders: 7 years for accounting compliance</li>
                <li>• Audit logs: Immutable append-only</li>
              </ul>
            </div>
            <div>
              <h2 className="font-bold text-base">PII Classification</h2>
              <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300 text-xs">
                <li>• High Sensitivity: Customer phone, street address (masked for moderators/resellers)</li>
                <li>• Internal: Product COGS, profit margins (owner only)</li>
                <li>• Public: Catalog SKUs, sanitized order tracking timeline</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
