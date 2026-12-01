import { FileText, Bot } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { getStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function AuditLogPage() {
  const state = getStore();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileText className="h-7 w-7 text-emerald-600" /> Live Audit Log & AI Decision Trail
          </h1>
          <p className="text-sm text-slate-500 mt-1">Append-only record of all AI agent executions, order creations, and courier bookings.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-bold text-base mb-3">Append-Only Audit Logs ({state.auditLogs.length})</h2>
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto text-sm">
              {state.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-600">{log.actorName} ({log.actorType})</span>
                    <span className="text-slate-400">{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="font-semibold mt-1">{log.action} • {log.entityId}</div>
                  <div className="text-xs text-slate-500">{log.summary}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-bold text-base mb-3 flex items-center gap-2">
              <Bot className="h-4 w-4 text-emerald-600" /> AI Agent Runs ({state.aiAgentRuns.length})
            </h2>
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto text-sm">
              {state.aiAgentRuns.map((run) => (
                <div key={run.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{run.agentName}</span>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Conf: {Math.round(run.confidence * 100)}% • {run.latencyMs}ms
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Input: {run.input}</div>
                  <div className="text-xs mt-1">Output: {run.output}</div>
                  <div className="text-[11px] font-mono text-emerald-600 mt-1">Tools: {run.toolCalls.join(', ')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
