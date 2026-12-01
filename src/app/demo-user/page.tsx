'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, CheckCircle2, ExternalLink, Send, ShoppingBag, Sparkles, AlertTriangle } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { formatBDT } from '@/lib/i18n';
import { Channel, Message, Order, Product } from '@/lib/types';

export default function DemoUserPage() {
  const [channel, setChannel] = useState<Channel>('messenger');
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      conversationId: 'new',
      sender: 'ai',
      isAi: true,
      content:
        '🤖 AI Assistant: আসসালামু আলাইকুম! রাকিব ফ্যাশন হাউসে স্বাগতম। বাংলা, বাংলিশ অথবা ইংরেজিতে আপনার পছন্দের পণ্য সম্পর্কে লিখুন — যেমন: "ভাই কালো টিশার্ট আছে? XL ২টা লাগবে"',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/store?role=public')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => {});
  }, []);

  const sendMessage = async (textToSend?: string) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setLoading(true);

    const optimistic: Message = {
      id: `local-${Date.now()}`,
      conversationId: conversationId || 'new',
      sender: 'customer',
      content: msg,
      isAi: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, channel, message: msg }),
      });
      const data = await res.json();
      if (data.conversation?.id) setConversationId(data.conversation.id);
      if (data.conversation?.messages) {
        setMessages(data.conversation.messages);
      }
      if (data.createdOrder) {
        setCreatedOrder(data.createdOrder);
      }
      if (data.isDuplicate && data.duplicateOfCode) {
        setDuplicateWarning(`Potential duplicate of ${data.duplicateOfCode} flagged for review.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'ভাই কালো টিশার্ট আছে? XL ২টা লাগবে',
    'Rahim, 01712345678, Savar Dhaka',
    'Confirm',
    'আমার পার্সেলের সাইজ এক্সচেঞ্জ/রিফান্ড করতে চাই',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Public Customer Experience (No Login Required)
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold">
              Customer AI Shopping & Order Assistant
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Test the full Bangla / Banglish / English flow from inquiry to automatic order & courier booking.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            {(['messenger', 'whatsapp', 'web'] as Channel[]).map((ch) => (
              <button
                key={ch}
                onClick={() => setChannel(ch)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  channel === ch
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chat Panel */}
          <div className="lg:col-span-2 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden h-[620px]">
            <div
              className={`px-5 py-3.5 text-white flex items-center justify-between ${
                channel === 'whatsapp'
                  ? 'bg-emerald-700'
                  : channel === 'messenger'
                  ? 'bg-blue-600'
                  : 'bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Bot className="h-5 w-5" />
                <div>
                  <div className="font-bold text-sm">Rakib Fashion House — AI Assistant</div>
                  <div className="text-[11px] opacity-85 capitalize">{channel} Channel • Bangla / Banglish / EN</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setConversationId(undefined);
                  setCreatedOrder(null);
                  setDuplicateWarning(null);
                  setMessages([messages[0]]);
                }}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
              >
                New Chat
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/50">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line shadow-sm ${
                      m.sender === 'customer'
                        ? 'bg-emerald-600 text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-slate-500 animate-pulse">🤖 AI Agent is checking stock & calculating...</div>
              )}
            </div>

            {/* Quick Acceptance Test Buttons */}
            <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-2 bg-slate-50 dark:bg-slate-900/60 flex flex-wrap gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1 self-center">Quick test steps:</span>
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  onClick={() => sendMessage(qp)}
                  className="rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2 bg-white dark:bg-slate-900"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type in Bangla, Banglish, or English..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-white font-semibold text-sm hover:bg-emerald-500 disabled:opacity-50 flex items-center gap-1.5"
              >
                <Send className="h-4 w-4" /> Send
              </button>
            </form>
          </div>

          {/* Right Sidebar: Order Confirmation + Catalog */}
          <div className="space-y-4">
            {createdOrder && (
              <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 p-5 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                  <CheckCircle2 className="h-5 w-5" />
                  Order Confirmed: {createdOrder.orderCode}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Stock deducted atomically & Sandbox Courier booked ({createdOrder.trackingId}).
                </p>
                {duplicateWarning && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 p-2 text-xs text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {duplicateWarning}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/track/${createdOrder.orderCode}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    Track {createdOrder.orderCode} <ExternalLink className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/demo-admin"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                  >
                    View in Seller Admin
                  </Link>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-emerald-600" /> Live Catalog (Real Stock)
                </h2>
                <Link href="/shop" className="text-xs font-semibold text-emerald-600 hover:underline">
                  Full Shop →
                </Link>
              </div>
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {products.slice(0, 6).map((p) => {
                  const totalStock = p.variants.reduce((acc, v) => acc + v.stockQty, 0);
                  return (
                    <div
                      key={p.id}
                      onClick={() => sendMessage(`${p.sku} ${p.nameEn} নিতে চাই`)}
                      className="cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-emerald-500 transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{p.nameEn}</span>
                        <span className="font-bold text-sm text-emerald-600">{formatBDT(p.sellPrice)}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{p.nameBn} • SKU: {p.sku}</div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Sizes: {[...new Set(p.variants.map((v) => v.size))].join(', ')}</span>
                        <span className="text-emerald-600 font-semibold">{totalStock} in stock</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
