'use client';

import { useStore } from '@/lib/store';
import Link from 'next/link';

export default function MobileNav() {
  const { activeTab, setActiveTab, setAddFriendOpen } = useStore();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-40 flex" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
      <button
        onClick={() => setAddFriendOpen(true)}
        className="flex-1 py-3 text-center text-xs font-medium text-neutral-500 hover:text-terracotta"
      >
        <svg className="w-5 h-5 mx-auto mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" /></svg>
        Add
      </button>
      <button
        onClick={() => setActiveTab('profile')}
        className={`flex-1 py-3 text-center text-xs font-medium ${activeTab === 'profile' ? 'text-terracotta' : 'text-neutral-500'}`}
      >
        <svg className="w-5 h-5 mx-auto mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" /></svg>
        Profile
      </button>
      <button
        onClick={() => setActiveTab('planner')}
        className={`flex-1 py-3 text-center text-xs font-medium ${activeTab === 'planner' ? 'text-terracotta' : 'text-neutral-500'}`}
      >
        <svg className="w-5 h-5 mx-auto mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" /></svg>
        Planner
      </button>
      <button
        onClick={() => setActiveTab('assistant')}
        className={`flex-1 py-3 text-center text-xs font-medium ${activeTab === 'assistant' ? 'text-terracotta' : 'text-neutral-500'}`}
      >
        <svg className="w-5 h-5 mx-auto mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" /></svg>
        Chat
      </button>
      <Link
        href="/orders"
        className="flex-1 py-3 text-center text-xs font-medium text-neutral-500 hover:text-terracotta"
      >
        <svg className="w-5 h-5 mx-auto mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
        Orders
      </Link>
    </nav>
  );
}
