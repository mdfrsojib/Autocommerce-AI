'use client';

import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

export function PromptViewer({ promptText }: { promptText: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Terminal className="h-7 w-7 text-emerald-600" /> Submitted Master Prompt
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {promptText.length.toLocaleString()} characters • {promptText.split(/\s+/).length.toLocaleString()} words
          </p>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(promptText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Master Prompt'}
        </button>
      </div>
      <pre className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed overflow-x-auto">
        {promptText}
      </pre>
    </div>
  );
}
