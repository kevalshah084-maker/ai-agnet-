'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/agents', label: 'Agents', icon: '🤖' },
  { href: '/chat', label: 'Chat', icon: '💬' },
  { href: '/memory', label: 'Memory', icon: '🧠' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-border bg-panel dark:border-border-dark dark:bg-panel-dark">
      <div className="px-5 py-5">
        <span className="text-lg font-semibold tracking-tight">KS-JARVIS</span>
        <p className="text-xs text-zinc-500">AI Workforce OS</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV_ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-zinc-600 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/5'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 text-xs text-zinc-500">v0.1 MVP</div>
    </aside>
  );
}
