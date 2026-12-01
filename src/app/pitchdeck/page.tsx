import { TrendingUp } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function PitchDeckPage() {
  const sections = [
    { label: 'Problem', text: 'Over 500,000 Facebook/WhatsApp home-based sellers in Bangladesh lose hours daily to manual chat replies, WhatsApp order groups, and courier re-entry.' },
    { label: 'Solution', text: 'AutoCommerce AI automates Bangla/Banglish sales chats, structured extraction, inventory deduction, Steadfast/Pathao booking, and COD profit tracking.' },
    { label: 'Market Opportunity', text: 'Bangladesh F-commerce is a multi-billion BDT market growing rapidly across Dhaka, Chattogram, Sylhet, and diaspora sellers.' },
    { label: 'Business Model', text: 'Starter (Free up to 50 orders/mo) • Pro (৳999/mo) • Business (৳2,999/mo + reseller network & multi-courier sync).' },
    { label: 'Competitive Moat', text: 'Deep Bangla/Banglish commerce NLP, BD phone & district normalization, local courier adapters, and end-to-end COD reconciliation.' },
    { label: 'Go-To-Market', text: 'University entrepreneur communities, Facebook seller groups, and Steadfast/Pathao merchant partnerships.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <TrendingUp className="h-7 w-7 text-emerald-600" /> Investor Pitch Deck
          </h1>
          <p className="text-sm text-slate-500 mt-1">AutoCommerce AI — Scaling AI-native commerce infrastructure for Bangladesh.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="text-xs font-bold uppercase text-emerald-600">{s.label}</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{s.text}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
