'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

const SLIDES = [
  { title: '1. AutoCommerce AI', subtitle: 'From Customer Conversation to Successful Delivery — Powered by AI', body: 'An autonomous Bangla-English social-commerce operating system built for Bangladeshi home-based Facebook & WhatsApp sellers.' },
  { title: '2. The Real-World Problem', subtitle: 'A University Student Running a Facebook Clothing Brand', body: '20 human moderators, WhatsApp order groups, manual Steadfast/Pathao entry, duplicate orders, and zero real-time profit visibility.' },
  { title: '3. Operational Cost & Pain', subtitle: 'Why Manual F-Commerce Breaks at Scale', body: '৳2,40,000/month in repetitive moderator labor, ~8 minutes per order, oversold variants, and uncollected COD leakage.' },
  { title: '4. The Solution', subtitle: 'One Autonomous AI Pipeline', body: 'Customer chats in Bangla/Banglish/English → AI checks real stock → collects & validates info → customer confirms → atomic order + courier booking.' },
  { title: '5. 8 Specialized AI Agents', subtitle: 'Modular Orchestration', body: 'Sales, Order Extraction, Validation & Duplicate Detection, Fulfillment, Finance, Marketing Content, Business Insights, and Support Escalation.' },
  { title: '6. Live Demo Workflow', subtitle: '30-Second Acceptance Flow', body: 'Try /demo-user with "ভাই কালো টিশার্ট আছে? XL ২টা লাগবে" → confirm → inspect live order in /demo-admin, /track, and /audit.' },
  { title: '7. Honest Integration Architecture', subtitle: 'Adapter Pattern (Sandbox & Live-Ready)', body: 'Steadfast & Pathao adapters, Meta Messenger & WhatsApp Cloud webhooks, Google Sheets sync, and instant CSV/Excel export.' },
  { title: '8. Financial & Reseller Engine', subtitle: 'Beyond Order Taking', body: 'Tracks Expected Revenue vs Collected COD vs Settled vs Net Profit, plus reseller referral links and automated commission ledgers.' },
  { title: '9. Security & Responsible AI', subtitle: 'Built for Trust', body: 'Tenant RLS isolation, PII masking, zero LLM price hallucination, explicit consent before ordering, and append-only audit logs.' },
  { title: '10. Roadmap & Impact', subtitle: 'Empowering 500,000+ Bangladeshi F-Commerce Sellers', body: '90% reduction in repetitive moderator workload, <30s order processing, and full data sovereignty for every small business.' },
];

export default function PresentationPage() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const slide = SLIDES[idx];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-12 flex flex-col justify-center">
        <div className="flex items-center justify-between mb-4 text-sm text-slate-500">
          <span className="flex items-center gap-2 font-semibold text-emerald-600">
            <Presentation className="h-4 w-4" /> Interactive 10-Slide Presentation (Use ← / → keys)
          </span>
          <span>Slide {idx + 1} / {SLIDES.length}</span>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-10 sm:p-16 shadow-2xl min-h-[380px] flex flex-col justify-center">
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">{slide.subtitle}</div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold">{slide.title}</h1>
          <p className="mt-5 text-lg text-slate-200 max-w-3xl leading-relaxed">{slide.body}</p>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <div className="flex gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-2.5 w-2.5 rounded-full ${i === idx ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
            disabled={idx === SLIDES.length - 1}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
