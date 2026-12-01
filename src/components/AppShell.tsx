'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, Moon, Sun, Globe, Menu, X } from 'lucide-react';
import { DICTIONARY, UiLang } from '@/lib/i18n';

const PRIMARY_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/demo-user', label: 'Customer Demo' },
  { href: '/demo-admin', label: 'Seller Demo' },
  { href: '/shop', label: 'Shop' },
  { href: '/track', label: 'Track' },
  { href: '/reseller', label: 'Reseller' },
];

const GOVERNANCE_LINKS = [
  { href: '/admin', label: 'Admin' },
  { href: '/architecture', label: 'Architecture' },
  { href: '/data', label: 'Data & Sovereignty' },
  { href: '/security', label: 'Security' },
  { href: '/audit', label: 'Audit Logs' },
  { href: '/responsible-ai', label: 'Responsible AI' },
  { href: '/presentation', label: 'Presentation' },
  { href: '/pitchdeck', label: 'Pitch Deck' },
  { href: '/docs', label: 'Docs' },
  { href: '/prompt', label: 'Master Prompt' },
];

export function PublicHeader({
  lang,
  setLang,
}: {
  lang?: UiLang;
  setLang?: (l: UiLang) => void;
}) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const currentLang = lang || 'en';
  const t = DICTIONARY[currentLang];

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDark(isDark);
  }, []);

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setDark(!dark);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Bot className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            {t.brand}
            <span className="ml-1.5 rounded bg-emerald-100 dark:bg-emerald-950 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              BD
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {PRIMARY_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                pathname === l.href
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {setLang && (
            <button
              onClick={() => setLang(currentLang === 'en' ? 'bn' : 'en')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle Bangla / English"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              {currentLang === 'en' ? 'বাংলা' : 'English'}
            </button>
          )}
          <button
            onClick={toggleDark}
            className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 space-y-1 bg-white dark:bg-slate-950">
          {[...PRIMARY_LINKS, ...GOVERNANCE_LINKS].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold text-white text-lg">
              <Bot className="h-5 w-5 text-emerald-400" />
              AutoCommerce AI
            </div>
            <p className="mt-2 text-sm text-slate-400">
              Autonomous Bangla-English social commerce operating system for Bangladeshi Facebook & WhatsApp sellers.
            </p>
            <p className="mt-2 text-xs text-emerald-400">
              Demo Tenant: Rakib Fashion House (Dhaka, Bangladesh) • Synthetic Seeded Data
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Product & Demos</h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {PRIMARY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-emerald-400 transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Governance, Architecture & Docs
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {GOVERNANCE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-emerald-400 transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>© 2026 AutoCommerce AI • Zero to Launch Competition Build</span>
          <span>Currency: BDT (৳) • Timezone: Asia/Dhaka (GMT+6)</span>
        </div>
      </div>
    </footer>
  );
}
