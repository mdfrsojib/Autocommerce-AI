import fs from 'fs';
import path from 'path';
import { PublicFooter, PublicHeader } from '@/components/AppShell';
import { PromptViewer } from '@/components/PromptViewer';

export default function PromptPage() {
  let promptText = 'Master Prompt file not found.';
  try {
    promptText = fs.readFileSync(path.join(process.cwd(), 'MASTER_PROMPT.md'), 'utf-8');
  } catch {
    // Fallback
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-10">
        <PromptViewer promptText={promptText} />
      </main>
      <PublicFooter />
    </div>
  );
}
