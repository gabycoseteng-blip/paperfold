'use client';

import { useStore } from '@/lib/store';
import { TabType } from '@/lib/types';

const TABS: { key: TabType; label: string }[] = [
  { key: 'profile', label: 'Profile' },
  { key: 'planner', label: 'Batch Planner' },
  { key: 'assistant', label: 'Card Assistant' },
];

export default function TabNav() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <div className="border-b px-6 hidden md:flex" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => setActiveTab(tab.key)}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === tab.key
              ? 'border-terracotta text-terracotta'
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
