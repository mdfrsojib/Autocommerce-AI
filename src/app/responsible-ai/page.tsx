import { HeartHandshake, CheckCircle2 } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function ResponsibleAiPage() {
  const pillars = [
    { title: 'AI Transparency', desc: 'Every automated reply is clearly prefixed with "🤖 AI Assistant" so customers always know when they are chatting with AI.' },
    { title: 'Human-in-the-Loop Escalation', desc: 'Refund requests, angry sentiment, low-confidence extractions (< 0.7), or typing "human/মানুষ" immediately pauses AI and routes to a moderator.' },
    { title: 'Zero Financial Hallucination', desc: 'The LLM never computes or invents prices, discounts, stock counts, or delivery charges. All money calculations happen deterministically in backend code.' },
    { title: 'Explicit Order Confirmation', desc: 'No order or courier booking is ever created without an explicit customer confirmation after viewing the itemized summary.' },
    { title: 'Bangla & Banglish Fairness', desc: 'Equal support for Bangla script (বাংলা), Banglish ("2ta lagbe"), and English so non-English-speaking sellers and buyers are never excluded.' },
    { title: 'Data Sovereignty & Privacy', desc: 'Sellers own 100% of their business data. Customer chats are never used to train external AI models.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <HeartHandshake className="h-7 w-7 text-emerald-600" /> Responsible AI Principles & Guardrails
          </h1>
          <p className="text-sm text-slate-500 mt-1">Safety, fairness, consent, and human oversight built into every agent.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {pillars.map((p) => (
            <div key={p.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" /> {p.title}
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
