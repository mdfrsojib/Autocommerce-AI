'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  LayoutDashboard,
  MessageSquare,
  ShoppingCart,
  ClipboardPaste,
  Video,
  Package,
  Truck,
  Wallet,
  Users,
  Sparkles,
  UserCheck,
  Zap,
  BookOpen,
  Download,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Send,
  Copy,
  Globe,
} from 'lucide-react';
import { DICTIONARY, UiLang, formatBDT, maskPhone } from '@/lib/i18n';
import { OrderStatus, StoreState } from '@/lib/types';

type TabId =
  | 'dashboard'
  | 'inbox'
  | 'orders'
  | 'paste'
  | 'live'
  | 'inventory'
  | 'courier'
  | 'finance'
  | 'resellers'
  | 'content'
  | 'customers'
  | 'automations'
  | 'knowledge';

interface StoreResponse extends StoreState {
  finance: {
    expectedRevenue: number;
    collectedCod: number;
    settledAmount: number;
    pendingWithCourier: number;
    totalCogs: number;
    courierFees: number;
    returnsValue: number;
    resellerCommissions: number;
    netProfit: number;
  };
  insights: {
    topProducts: Array<{ sku: string; name: string; qty: number; revenue: number }>;
    lowStock: Array<{ sku: string; name: string; color: string; size: string; stock: number }>;
    aiRunsCount: number;
    moderatorHoursSaved: number;
    monthlyModeratorSavingsBdt: number;
    summaryBn: string;
    recommendationEn: string;
  };
}

const CHART_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6'];

export function SellerWorkspace({ isDemo = true }: { isDemo?: boolean }) {
  const [tab, setTab] = useState<TabId>('dashboard');
  const [lang, setLang] = useState<UiLang>('en');
  const [roleView, setRoleView] = useState<'owner' | 'moderator'>('owner');
  const [data, setData] = useState<StoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Module states
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('conv-1');
  const [humanReply, setHumanReply] = useState('');

  // Paste-to-order
  const [pasteText, setPasteText] = useState(
    'ভাই কালো ২টা টিশার্ট L সাইজ, নাম রাকিব, সাভার ঢাকা, 01712345678\nAC15 M 1ta, Nusrat, 01812345678, Dhanmondi Dhaka'
  );
  const [extractedRows, setExtractedRows] = useState<any[]>([]);

  // Live selling
  const [liveCommenter, setLiveCommenter] = useState('Tanvir');
  const [liveCommentText, setLiveCommentText] = useState('AC12 XL 2ta');

  // Content studio
  const [contentProductId, setContentProductId] = useState('prod-1');
  const [contentTone, setContentTone] = useState<'casual' | 'premium' | 'offer'>('casual');
  const [generatedContent, setGeneratedContent] = useState<{
    banglaPost: string;
    englishPost: string;
    liveScript: string;
  } | null>(null);

  // Knowledge Base form
  const [kbTitle, setKbTitle] = useState('');
  const [kbContent, setKbContent] = useState('');

  const t = DICTIONARY[lang];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/store?role=${roleView}`);
      const json = (await res.json()) as StoreResponse;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, [roleView]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const channelChartData = useMemo(() => {
    if (!data) return [];
    const counts: Record<string, number> = { messenger: 0, whatsapp: 0, web: 0, live: 0 };
    for (const o of data.orders) {
      counts[o.channel] = (counts[o.channel] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [data]);

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    return data.orders.filter((o) => {
      const matchesSearch =
        !orderSearch ||
        o.orderCode.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customerPhone.includes(orderSearch);
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, orderSearch, statusFilter]);

  const navItems: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'inbox', label: t.inbox, icon: MessageSquare },
    { id: 'orders', label: t.orders, icon: ShoppingCart },
    { id: 'paste', label: t.pasteToOrder, icon: ClipboardPaste },
    { id: 'live', label: t.liveSelling, icon: Video },
    { id: 'inventory', label: t.inventory, icon: Package },
    { id: 'courier', label: t.courier, icon: Truck },
    { id: 'finance', label: t.finance, icon: Wallet },
    { id: 'resellers', label: t.resellers, icon: Users },
    { id: 'content', label: t.contentStudio, icon: Sparkles },
    { id: 'customers', label: t.customers, icon: UserCheck },
    { id: 'automations', label: t.automations, icon: Zap },
    { id: 'knowledge', label: t.knowledgeBase, icon: BookOpen },
  ];

  const handleResetDemo = async () => {
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    });
    await fetchData();
    showToast('Demo data reset to clean Rakib Fashion House dataset.');
  };

  const handleBookCourier = async (ids: string[], courier: 'steadfast' | 'pathao' = 'steadfast') => {
    if (!ids.length) return;
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'book_courier', orderIds: ids, courier }),
    });
    setSelectedOrderIds([]);
    await fetchData();
    showToast(`Booked ${ids.length} order(s) with ${courier.toUpperCase()} (Sandbox).`);
  };

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    await fetchData();
    showToast(`Updated order status to ${status}.`);
  };

  const handlePasteExtract = async () => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'extract_bulk', text: pasteText }),
    });
    const json = await res.json();
    setExtractedRows(json.extracted || []);
    showToast(`Extracted ${json.extracted?.length || 0} order(s) from pasted text.`);
  };

  const handleCreateExtractedOrder = async (row: any) => {
    const prod = data?.products.find((p) => p.sku === row.sku) || data?.products[0];
    const variant = prod?.variants.find((v) => !row.size || v.size === row.size) || prod?.variants[0];
    if (!variant) return;
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: row.customerName || 'WhatsApp Customer',
        phone: row.phone || '01711112222',
        address: row.address || 'Dhaka, Bangladesh',
        district: row.district || 'Dhaka',
        variantId: variant.id,
        qty: row.qty || 1,
        channel: 'whatsapp',
        paymentMethod: row.paymentMethod || 'cod',
        autoBookCourier: true,
      }),
    });
    await fetchData();
    showToast('Order created & booked to courier!');
  };

  const handleSendLiveComment = async () => {
    await fetch('/api/live', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commenter: liveCommenter, comment: liveCommentText }),
    });
    await fetchData();
    showToast('Live comment parsed by AI!');
  };

  const handleGenerateContent = async () => {
    const res = await fetch('/api/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: contentProductId, tone: contentTone }),
    });
    const json = await res.json();
    setGeneratedContent(json.content);
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-sm font-semibold text-emerald-600 animate-pulse">
          Loading AutoCommerce AI Workspace...
        </div>
      </div>
    );
  }

  const activeConv = data.conversations.find((c) => c.id === activeConvId) || data.conversations[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {isDemo && (
        <div className="bg-emerald-700 text-white px-4 py-2 text-xs font-medium flex flex-wrap items-center justify-between gap-2">
          <span>
            ✅ {t.demoBanner} • Viewing as <strong>{roleView.toUpperCase()}</strong>
          </span>
          <div className="flex items-center gap-2">
            <select
              value={roleView}
              onChange={(e) => setRoleView(e.target.value as 'owner' | 'moderator')}
              className="rounded bg-emerald-800 px-2 py-1 text-xs font-semibold"
              aria-label="Role view"
            >
              <option value="owner">Owner (Full PII)</option>
              <option value="moderator">Moderator (Masked PII)</option>
            </select>
            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-1 hover:bg-white/25"
            >
              <RotateCcw className="h-3 w-3" /> {t.resetDemo}
            </button>
            <Link href="/demo-user" className="rounded bg-slate-900 px-2.5 py-1 font-semibold hover:bg-slate-800">
              Open /demo-user
            </Link>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl bg-slate-900 text-white px-4 py-3 text-sm font-medium shadow-xl border border-emerald-500/40">
          {toast}
        </div>
      )}

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hidden lg:flex flex-col justify-between">
          <div>
            <Link href="/" className="flex items-center gap-2 px-3 py-2 font-bold text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" /> {data.shop.name}
            </Link>
            <nav className="mt-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    tab === item.id
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 text-xs">
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 py-1.5 font-semibold"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              {lang === 'en' ? 'Switch to বাংলা' : 'Switch to English'}
            </button>
            <div className="flex flex-wrap gap-2 px-1 text-[11px] text-slate-500">
              <Link href="/audit" className="hover:text-emerald-600">/audit</Link>
              <Link href="/security" className="hover:text-emerald-600">/security</Link>
              <Link href="/architecture" className="hover:text-emerald-600">/architecture</Link>
              <Link href="/data" className="hover:text-emerald-600">/data</Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          {/* Mobile Tab Strip */}
          <div className="lg:hidden mb-4 flex gap-1.5 overflow-x-auto pb-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === item.id ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* 1. DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">{t.dashboard}</h1>
                  <p className="text-sm text-slate-500">Real-time AI operations & financial overview for {data.shop.name}</p>
                </div>
                <a
                  href="/api/export?format=csv"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  <Download className="h-4 w-4" /> {t.exportCsv}
                </a>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Orders', value: String(data.orders.length), sub: 'Last 14 days + live orders' },
                  { label: t.totalRevenue, value: formatBDT(data.finance.expectedRevenue), sub: `Net Profit: ${formatBDT(data.finance.netProfit)}` },
                  { label: t.timeSaved, value: `${data.insights.moderatorHoursSaved} hrs`, sub: 'vs. 20 manual moderators' },
                  { label: t.pendingCod, value: formatBDT(data.finance.pendingWithCourier), sub: `Settled: ${formatBDT(data.finance.settledAmount)}` },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                    <div className="text-xs font-semibold text-slate-500 uppercase">{kpi.label}</div>
                    <div className="mt-2 text-2xl font-extrabold">{kpi.value}</div>
                    <div className="mt-1 text-xs text-emerald-600 font-medium">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <h2 className="font-bold text-sm mb-4">Top Selling Products (Revenue BDT)</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.insights.topProducts}>
                        <XAxis dataKey="sku" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <h2 className="font-bold text-sm mb-4">Orders by Channel</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={channelChartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                          {channelChartData.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center text-xs">
                    {channelChartData.map((c, idx) => (
                      <span key={c.name} className="flex items-center gap-1 capitalize">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                        {c.name} ({c.value})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Insights Card */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-5">
                <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="h-4 w-4" /> AI Business Insights Agent
                </div>
                <p className="mt-2 text-sm">{data.insights.summaryBn}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Recommendation: {data.insights.recommendationEn}
                </p>
              </div>
            </div>
          )}

          {/* 2. OMNICHANNEL INBOX */}
          {tab === 'inbox' && (
            <div className="grid gap-4 lg:grid-cols-3 h-[640px]">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 overflow-y-auto">
                <h2 className="font-bold text-sm px-2 mb-3">Conversations ({data.conversations.length})</h2>
                <div className="space-y-2">
                  {data.conversations.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setActiveConvId(c.id)}
                      className={`w-full text-left rounded-xl p-3 border transition ${
                        activeConv?.id === c.id
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-sm font-semibold">
                        <span>{c.customerName}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            c.status === 'needs_human'
                              ? 'bg-rose-100 text-rose-700'
                              : c.status === 'ai_active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 truncate">
                        {c.channel.toUpperCase()} • {c.messages[c.messages.length - 1]?.content}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{activeConv?.customerName}</div>
                    <div className="text-xs text-slate-500">
                      {activeConv?.channel.toUpperCase()} • {maskPhone(activeConv?.customerPhone || '')}
                    </div>
                  </div>
                  <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold">
                    Status: {activeConv?.status}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeConv?.messages.map((m) => (
                    <div key={m.id} className={`flex ${m.sender === 'customer' ? 'justify-start' : 'justify-end'}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                          m.sender === 'customer'
                            ? 'bg-slate-100 dark:bg-slate-800'
                            : m.sender === 'human'
                            ? 'bg-amber-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!humanReply.trim() || !activeConv) return;
                    await fetch('/api/orders', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        action: 'human_reply',
                        conversationId: activeConv.id,
                        message: humanReply,
                      }),
                    });
                    setHumanReply('');
                    await fetchData();
                    showToast('Moderator reply sent (AI paused for this chat).');
                  }}
                  className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2"
                >
                  <input
                    value={humanReply}
                    onChange={(e) => setHumanReply(e.target.value)}
                    placeholder="Moderator takeover reply..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm bg-transparent"
                  />
                  <button className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500 flex items-center gap-1">
                    <Send className="h-4 w-4" /> Takeover & Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 3. ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">{t.orders} ({filteredOrders.length})</h1>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search AC-code, name, phone..."
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  >
                    <option value="all">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="booked">Booked</option>
                    <option value="in_transit">In Transit</option>
                    <option value="delivered">Delivered</option>
                    <option value="returned">Returned</option>
                  </select>
                  {selectedOrderIds.length > 0 && (
                    <button
                      onClick={() => handleBookCourier(selectedOrderIds, 'steadfast')}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Book {selectedOrderIds.length} to Steadfast
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Select</th>
                      <th className="p-3">Order ID</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Items</th>
                      <th className="p-3">Total</th>
                      <th className="p-3">Courier / Tracking</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredOrders.slice(0, 30).map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedOrderIds.includes(o.id)}
                            onChange={(e) =>
                              setSelectedOrderIds((prev) =>
                                e.target.checked ? [...prev, o.id] : prev.filter((id) => id !== o.id)
                              )
                            }
                          />
                        </td>
                        <td className="p-3 font-bold">
                          <Link href={`/track/${o.orderCode}`} className="text-emerald-600 hover:underline">
                            {o.orderCode}
                          </Link>
                          {o.duplicateOf && (
                            <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              <AlertTriangle className="h-3 w-3" /> DUP
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-medium">{o.customerName}</div>
                          <div className="text-xs text-slate-500">{o.customerPhone} • {o.district}</div>
                        </td>
                        <td className="p-3 text-xs">
                          {o.items.map((it) => `${it.sku} (${it.color}, ${it.size}) ×${it.qty}`).join(', ')}
                        </td>
                        <td className="p-3 font-semibold">{formatBDT(o.total)}</td>
                        <td className="p-3 text-xs">
                          {o.trackingId ? (
                            <span className="font-mono text-emerald-600">
                              {o.courier?.toUpperCase()} • {o.trackingId}
                            </span>
                          ) : (
                            <span className="text-slate-400">Not booked</span>
                          )}
                        </td>
                        <td className="p-3">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateStatus(o.id, e.target.value as OrderStatus)}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1 text-xs font-semibold"
                          >
                            {['confirmed', 'booked', 'picked', 'in_transit', 'delivered', 'returned', 'cancelled'].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="p-3">
                          {!o.trackingId && (
                            <button
                              onClick={() => handleBookCourier([o.id], 'steadfast')}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Book Courier
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. PASTE-TO-ORDER */}
          {tab === 'paste' && (
            <div className="space-y-4 max-w-4xl">
              <h1 className="text-2xl font-bold">Paste-to-Order (WhatsApp Group Replacement)</h1>
              <p className="text-sm text-slate-500">
                Paste unstructured Bangla or Banglish order lines from WhatsApp groups. AI extracts structured fields and books couriers in one click.
              </p>
              <textarea
                rows={4}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-sm"
              />
              <button
                onClick={handlePasteExtract}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Extract Orders with AI
              </button>

              {extractedRows.length > 0 && (
                <div className="space-y-3 mt-4">
                  {extractedRows.map((row, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="text-sm">
                        <div className="font-bold">
                          {row.customerName || 'Unknown'} • {row.phone || 'No Phone'} • {row.district || 'Dhaka'}
                        </div>
                        <div className="text-xs text-slate-500">
                          Product: {row.sku || 'AC12'} | Size: {row.size || 'L'} | Qty: {row.qty || 1} | Confidence:{' '}
                          {Math.round((row.confidence || 0.9) * 100)}%
                        </div>
                      </div>
                      <button
                        onClick={() => handleCreateExtractedOrder(row)}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        Create & Book Courier
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. LIVE SELLING */}
          {tab === 'live' && (
            <div className="space-y-4 max-w-4xl">
              <h1 className="text-2xl font-bold">Live Selling Assistant (Simulated Facebook Live)</h1>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <input
                    value={liveCommenter}
                    onChange={(e) => setLiveCommenter(e.target.value)}
                    placeholder="Commenter name"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm bg-transparent"
                  />
                  <input
                    value={liveCommentText}
                    onChange={(e) => setLiveCommentText(e.target.value)}
                    placeholder="Comment e.g. AC12 L 2ta or দাম কত?"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm bg-transparent"
                  />
                  <button
                    onClick={handleSendLiveComment}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Simulate Live Comment
                  </button>
                </div>

                <div className="space-y-2.5">
                  {data.liveSessions[0]?.comments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-sm">
                      <div className="font-bold">{c.commenter}: &ldquo;{c.comment}&rdquo;</div>
                      <div className="text-xs text-emerald-600 mt-1">{c.aiReply}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. INVENTORY */}
          {tab === 'inventory' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">{t.inventory}</h1>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.products.map((p) => {
                  const totalStock = p.variants.reduce((s, v) => s + v.stockQty, 0);
                  const low = p.variants.some((v) => v.stockQty <= v.lowStockThreshold);
                  return (
                    <div key={p.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-emerald-600">{p.sku}</span>
                        {low && <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">LOW STOCK</span>}
                      </div>
                      <div className="mt-1 font-bold">{p.nameEn}</div>
                      <div className="text-xs text-slate-500">{p.nameBn}</div>
                      <div className="mt-2 text-sm font-semibold">
                        Sell: {formatBDT(p.sellPrice)} <span className="text-xs text-slate-400">(Cost: {formatBDT(p.costPrice)})</span>
                      </div>
                      <div className="mt-2 text-xs text-slate-500">Total Stock: <strong>{totalStock}</strong> across {p.variants.length} variants</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. COURIER */}
          {tab === 'courier' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Courier Management (Steadfast & Pathao Sandbox)</h1>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Order</th>
                      <th className="p-3">Courier</th>
                      <th className="p-3">Tracking ID</th>
                      <th className="p-3">Consignment</th>
                      <th className="p-3">Mode</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.courierBookings.slice(0, 20).map((cb) => (
                      <tr key={cb.id}>
                        <td className="p-3 font-bold">{cb.orderCode}</td>
                        <td className="p-3 uppercase font-semibold">{cb.courier}</td>
                        <td className="p-3 font-mono text-emerald-600">{cb.trackingId}</td>
                        <td className="p-3 font-mono text-xs">{cb.consignmentId}</td>
                        <td className="p-3">
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            {cb.isSandbox ? 'SANDBOX' : 'LIVE'}
                          </span>
                        </td>
                        <td className="p-3 capitalize">{cb.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. FINANCE */}
          {tab === 'finance' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Financial & COD Reconciliation Dashboard</h1>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Expected Revenue', val: data.finance.expectedRevenue },
                  { label: 'Collected COD', val: data.finance.collectedCod },
                  { label: 'Settled by Courier', val: data.finance.settledAmount },
                  { label: 'Estimated Net Profit', val: data.finance.netProfit },
                ].map((f) => (
                  <div key={f.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                    <div className="text-xs font-semibold text-slate-500 uppercase">{f.label}</div>
                    <div className="mt-2 text-2xl font-extrabold text-emerald-600">{formatBDT(f.val)}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h2 className="font-bold text-sm mb-3">Recent Ledger Entries</h2>
                <div className="space-y-2 text-sm max-h-80 overflow-y-auto">
                  {data.ledger.slice(0, 20).map((l) => (
                    <div key={l.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <div>
                        <span className="font-semibold uppercase text-xs text-emerald-600 mr-2">{l.type}</span>
                        <span>{l.reference}</span>
                      </div>
                      <span className="font-bold">{formatBDT(l.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 9. RESELLERS */}
          {tab === 'resellers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Reseller Network</h1>
                <Link href="/reseller" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
                  Open Public /reseller Portal
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {data.resellers.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                    <div className="font-bold">{r.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">Code: {r.referralCode} • {r.commissionPct}% Commission</div>
                    <div className="mt-3 text-lg font-extrabold text-emerald-600">{formatBDT(r.totalEarned)} Earned</div>
                    <div className="text-xs text-slate-500">Orders: {r.totalOrders} • Balance: {formatBDT(r.balance)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. CONTENT STUDIO */}
          {tab === 'content' && (
            <div className="space-y-4 max-w-4xl">
              <h1 className="text-2xl font-bold">AI Marketing Content Studio</h1>
              <div className="flex flex-wrap gap-3">
                <select
                  value={contentProductId}
                  onChange={(e) => setContentProductId(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  {data.products.map((p) => (
                    <option key={p.id} value={p.id}>{p.sku} — {p.nameEn}</option>
                  ))}
                </select>
                <select
                  value={contentTone}
                  onChange={(e) => setContentTone(e.target.value as 'casual' | 'premium' | 'offer')}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="casual">Casual Bangla/EN</option>
                  <option value="premium">Premium Brand</option>
                  <option value="offer">Flash Offer</option>
                </select>
                <button onClick={handleGenerateContent} className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white">
                  Generate Posts & Script
                </button>
              </div>
              {generatedContent && (
                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    { title: 'Bangla Facebook Post', text: generatedContent.banglaPost },
                    { title: 'English Caption', text: generatedContent.englishPost },
                    { title: 'Facebook Live Script', text: generatedContent.liveScript },
                  ].map((box) => (
                    <div key={box.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm">{box.title}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(box.text);
                            showToast('Copied to clipboard!');
                          }}
                          className="text-xs text-emerald-600 flex items-center gap-1"
                        >
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300 font-sans">{box.text}</pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. CUSTOMERS */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Customers & Long-Term AI Memory</h1>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">District</th>
                      <th className="p-3">Orders / Returns</th>
                      <th className="p-3">AI Memory</th>
                      <th className="p-3">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.customers.slice(0, 20).map((c) => (
                      <tr key={c.id}>
                        <td className="p-3 font-semibold">{c.name}</td>
                        <td className="p-3 font-mono text-xs">{c.phone}</td>
                        <td className="p-3">{c.district}</td>
                        <td className="p-3">{c.totalOrders} / {c.totalReturns}</td>
                        <td className="p-3 text-xs text-slate-500">
                          Prefers {c.memory.preferredColor}, {c.memory.preferredSize} ({c.memory.language})
                        </td>
                        <td className="p-3">
                          <span className={`rounded px-2 py-0.5 text-xs font-bold ${c.riskScore > 50 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {c.riskScore}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. AUTOMATIONS */}
          {tab === 'automations' && (
            <div className="space-y-4 max-w-3xl">
              <h1 className="text-2xl font-bold">Automation Center</h1>
              <div className="space-y-3">
                {data.automationRules.map((rule) => (
                  <div key={rule.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold text-sm">{rule.name}</div>
                      <div className="text-xs text-slate-500">Trigger: {rule.trigger} → {rule.action}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch('/api/store', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ action: 'toggle_rule', ruleId: rule.id }),
                        });
                        await fetchData();
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        rule.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {rule.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. KNOWLEDGE BASE & INTEGRATIONS */}
          {tab === 'knowledge' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Knowledge Base & Integration Honesty Status</h1>
                <p className="text-sm text-slate-500">External services run in honest Sandbox / Configuration Required mode until credentials are set.</p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {data.integrations.map((intg) => (
                  <div key={intg.provider} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm">{intg.label}</div>
                      <div className="text-xs text-slate-500 mt-1">{intg.modeNote}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        intg.status === 'connected'
                          ? 'bg-emerald-100 text-emerald-700'
                          : intg.status === 'sandbox'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {intg.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="font-bold text-sm">Seller Knowledge Base</h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={kbTitle}
                    onChange={(e) => setKbTitle(e.target.value)}
                    placeholder="Title (e.g. Eid Delivery Cut-off)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm bg-transparent"
                  />
                  <input
                    value={kbContent}
                    onChange={(e) => setKbContent(e.target.value)}
                    placeholder="Policy or FAQ content..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm bg-transparent"
                  />
                  <button
                    onClick={async () => {
                      if (!kbTitle || !kbContent) return;
                      await fetch('/api/store', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'add_kb', title: kbTitle, content: kbContent }),
                      });
                      setKbTitle('');
                      setKbContent('');
                      await fetchData();
                      showToast('Knowledge Base entry added!');
                    }}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Add KB Entry
                  </button>
                </div>
                <div className="space-y-2 pt-2">
                  {data.knowledgeBase.map((kb) => (
                    <div key={kb.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-sm">
                      <div className="font-bold flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {kb.title} <span className="text-[10px] uppercase text-slate-400">({kb.type})</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{kb.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
