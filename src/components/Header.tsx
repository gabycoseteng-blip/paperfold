'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="h-14 border-b flex items-center justify-between px-6 bg-white" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
      <Link href="/" className="font-display text-xl font-semibold text-neutral-900 tracking-tight">
        Paperfold Co.
      </Link>
      <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-500">
        <Link href="/" className="hover:text-neutral-900 transition-colors">Dashboard</Link>
        <Link href="/orders" className="hover:text-neutral-900 transition-colors">Orders</Link>
      </nav>
    </header>
  );
}
