import { Cpu, ArrowRight } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function ArchitecturePage() {
  const agents = [
    '1. Sales Agent — Bangla/Banglish/English Q&A, real catalog lookup',
    '2. Order Extraction Agent — Unstructured text to JSON + Bangla digit normalization',
    '3. Validation & Duplicate Agent — BD phone check, 24h duplicate flag, risk score',
    '4. Fulfillment Agent — Atomic order creation, stock -qty, idempotent courier booking',
    '5. Finance Agent — Expected vs Collected COD vs Settled vs Net Profit ledger',
    '6. Marketing Content Agent — Bilingual FB/IG posts & live-selling scripts',
    '7. Business Insights Agent — Low-stock alerts & daily summary',
    '8. Support Escalation Agent — Detects refunds/disputes & pauses AI for human takeover',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Cpu className="h-7 w-7 text-emerald-600" /> System & Multi-Agent Architecture
          </h1>
          <p className="text-sm text-slate-500 mt-1">Modular Next.js App Router + Gemini Orchestrator + Adapter Pattern + Supabase Postgres.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-bold text-sm uppercase text-slate-500 mb-4">End-to-End Pipeline</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {['Messenger / WhatsApp / Web', 'Agent Orchestrator', 'Backend Tools (Catalog & Stock)', 'Customer Confirmation', 'Atomic Order + Ledger', 'Steadfast / Pathao Adapter', 'Public Tracking'].map((step, i, arr) => (
              <div key={step} className="flex items-center gap-2">
                <span className="rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-emerald-800 dark:text-emerald-200">
                  {step}
                </span>
                {i < arr.length - 1 && <ArrowRight className="h-4 w-4 text-slate-400" />}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-bold text-base mb-3">8 Specialized AI Agents</h2>
          <div className="grid gap-2.5 md:grid-cols-2 text-sm">
            {agents.map((a) => (
              <div key={a} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 font-medium">
                {a}
              </div>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
