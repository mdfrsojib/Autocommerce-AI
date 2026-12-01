import { Lock, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function SecurityPage() {
  const controls = [
    { title: 'Tenant Isolation (Supabase RLS)', desc: 'Every table enforces shop_id = current_user_shop_id() via Row Level Security policies.' },
    { title: 'Server-Side Secrets Only', desc: 'GEMINI_API_KEY, Meta tokens, Steadfast/Pathao credentials, and Supabase service-role keys never ship to the browser.' },
    { title: 'Prompt-Injection Defense', desc: 'Customer text is treated strictly as untrusted data. AI agents cannot set prices, discounts, or delivery fees.' },
    { title: 'Idempotency & Atomic Transactions', desc: 'Orders and courier bookings require unique idempotency_key values to prevent double stock deduction or duplicate parcels.' },
    { title: 'PII Masking', desc: 'Phone numbers are masked (01712***789) on public tracking pages and moderator/reseller views.' },
    { title: 'Webhook Verification', desc: 'Meta Messenger & WhatsApp webhooks verify hub.verify_token and validate payloads server-side.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Lock className="h-7 w-7 text-emerald-600" /> Security Architecture & Threat Prevention
          </h1>
          <p className="text-sm text-slate-500 mt-1">Defense-in-depth across database, AI tool calling, APIs, and webhooks.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {controls.map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center gap-2 font-bold text-base">
                <ShieldCheck className="h-5 w-5 text-emerald-600" /> {c.title}
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
