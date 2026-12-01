'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { UiLang } from '@/lib/i18n';

export default function LandingPage() {
  const [lang, setLang] = useState<UiLang>('en');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader lang={lang} setLang={setLang} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white py-20 px-4">
          <div className="mx-auto max-w-7xl grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                {lang === 'bn'
                  ? 'বাংলাদেশি সোশ্যাল-কমার্সের জন্য AI অপারেটিং সিস্টেম'
                  : 'AI-Native Operating System for Bangladeshi Social Commerce'}
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {lang === 'bn'
                  ? 'কাস্টমারের মেসেজ থেকে কুরিয়ার ডেলিভারি — সম্পূর্ণ AI চালিত'
                  : 'From Customer Conversation to Successful Delivery — Powered by AI.'}
              </h1>
              <p className="mt-4 text-lg text-slate-300 max-w-xl">
                {lang === 'bn'
                  ? 'Facebook Messenger ও WhatsApp-এ বাংলা, বাংলিশ ও ইংরেজিতে অর্ডার গ্রহণ, স্টক চেক, Steadfast/Pathao বুকিং এবং COD হিসাব — সবকিছু অটোমেটেড।'
                  : 'Replace 20 manual moderators with 8 specialized AI agents. Understand Bangla, Banglish & English chats, verify stock, book Steadfast/Pathao couriers, and reconcile COD profit automatically.'}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/demo-user"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-emerald-400 transition"
                >
                  <MessageSquare className="h-4 w-4" />
                  {lang === 'bn' ? 'কাস্টমার AI ডেমো দেখুন' : 'Try Customer AI Demo'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo-admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  {lang === 'bn' ? 'সেলার ড্যাশবোর্ড ডেমো' : 'Try Seller Demo'}
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
                >
                  <Truck className="h-4 w-4" />
                  Track Order
                </Link>
              </div>
            </div>

            {/* Live conversation preview card */}
            <div className="rounded-2xl border border-emerald-500/20 bg-slate-900/80 p-6 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <Bot className="h-4 w-4" />
                  AutoCommerce AI Sales & Fulfillment Pipeline
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Live Demo Ready
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-4 py-2.5 text-white">
                  ভাই কালো টিশার্ট আছে? XL ২টা লাগবে। নাম রাকিব, সাভার ঢাকা, 01712345678
                </div>
                <div className="mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-slate-800 px-4 py-2.5 text-slate-100 border border-slate-700">
                  <div className="text-[11px] font-semibold text-emerald-400 mb-1">🤖 AI Assistant (Extracted + Stock Checked)</div>
                  জি রাকিব ভাইয়া! কালো XL টি-শার্ট স্টকে আছে। ২টির দাম ৳১,২০০ + ডেলিভারি ৳৮০ = <strong>৳১,২৮০ (COD)</strong>। কনফার্ম করতে &ldquo;Confirm&rdquo; লিখুন।
                </div>
                <div className="ml-auto max-w-[40%] rounded-2xl rounded-br-sm bg-emerald-600 px-4 py-2 text-white text-center font-semibold">
                  Confirm
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/50 p-3 text-xs text-emerald-200 flex items-center justify-between">
                  <span>✅ Order <strong>AC-1061</strong> Created • Stock -2 • Steadfast Booked</span>
                  <span className="font-mono text-emerald-300">SF-770241</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem vs Solution Case Study */}
        <section className="py-16 px-4 mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight">
              Built from a Real Bangladeshi F-Commerce Case Study
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              A university student running a Facebook clothing business with 20 human moderators vs. AutoCommerce AI.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-900 p-6">
              <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400">Before: Manual F-Commerce Chaos</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>• 20 moderators copying orders into WhatsApp groups (৳2,40,000/mo cost)</li>
                <li>• Owner manually retyping 100+ orders into Steadfast/Pathao portals daily</li>
                <li>• Duplicate orders, wrong phone digits, and oversold sizes</li>
                <li>• No visibility into Expected vs Collected COD vs Settled profit</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900 p-6">
              <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">After: AutoCommerce AI</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> AI Sales Agent handles Bangla/Banglish/English chats 24/7</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Atomic stock deduction + duplicate order warning within 24h</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Idempotent 1-click / auto Steadfast & Pathao courier booking</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Live COD reconciliation, reseller commissions & net profit ledger</li>
              </ul>
            </div>
          </div>

          {/* 4 Pillar Cards */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Bot, title: '8 Specialized AI Agents', desc: 'Sales, Extraction, Validation, Fulfillment, Finance, Content, Insights & Escalation.' },
              { icon: PackageCheck, title: 'Live Selling & Paste-to-Order', desc: 'Turn Facebook Live comments ("AC12 L 2ta") or WhatsApp dumps into orders.' },
              { icon: Users, title: 'Reseller Ecosystem', desc: 'Referral codes, commission tracking, and dedicated /reseller portal.' },
              { icon: ShieldCheck, title: 'Governance & Security', desc: 'Tenant RLS, PII masking, append-only audit logs, and zero LLM price hallucination.' },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
                <card.icon className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                <h3 className="mt-3 font-bold text-base">{card.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{card.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-slate-900 text-white p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                <TrendingUp className="h-4 w-4" /> Ready to test the live end-to-end flow?
              </div>
              <h3 className="mt-1 text-2xl font-bold">Run the Acceptance Test in 30 Seconds</h3>
              <p className="text-sm text-slate-300 mt-1">
                Place an order in Bangla on /demo-user, then watch it appear in /demo-admin, /track, and /audit.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/demo-user" className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400">
                Open /demo-user
              </Link>
              <Link href="/demo-admin" className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-bold hover:bg-slate-800">
                Open /demo-admin
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
