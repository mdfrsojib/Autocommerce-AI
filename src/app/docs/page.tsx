import { BookOpen } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';

export default function DocsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-emerald-600" /> Documentation & Integration Guide
          </h1>
          <p className="text-sm text-slate-500 mt-1">Quick start, API endpoints, Supabase setup, and external credential configuration.</p>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold text-lg">1. Quick Start (Local & Demo)</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Run <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">npm install && npm run dev</code>. Open <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">/demo-user</code> to place an order in Bangla/English, then view it immediately in <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">/demo-admin</code>, <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">/track</code>, and <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">/audit</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold text-lg">2. API Endpoints</h2>
            <ul className="mt-2 space-y-1.5 text-sm font-mono text-slate-600 dark:text-slate-300">
              <li>• POST /api/ai/chat — Multi-agent customer conversation & order extraction</li>
              <li>• GET / POST / PATCH /api/orders — Order management, Paste-to-Order, courier booking</li>
              <li>• POST /api/live — Parse Facebook Live comments into draft orders</li>
              <li>• POST /api/content — Generate Bangla/English marketing posts</li>
              <li>• GET / POST /api/webhooks/meta — Meta Messenger & WhatsApp Cloud webhook</li>
              <li>• GET /api/export?format=csv|json — Export orders CSV or full shop JSON</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold text-lg">3. Connecting Live Credentials (.env.local)</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Copy <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">.env.example</code> to <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">.env.local</code> and add <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">GEMINI_API_KEY</code>, <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>, <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">STEADFAST_API_KEY</code>, and Meta tokens when moving from Sandbox to Live.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
