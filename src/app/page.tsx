'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import TabNav from '@/components/TabNav';
import ProfileTab from '@/components/ProfileTab';
import BatchPlanner from '@/components/BatchPlanner';
import CardAssistant from '@/components/CardAssistant';
import AddFriendModal from '@/components/AddFriendModal';
import CardShopModal from '@/components/CardShopModal';
import MobileNav from '@/components/MobileNav';
import MobileFriendSheet from '@/components/MobileFriendSheet';
import Toast from '@/components/Toast';
import { useStore } from '@/lib/store';

export default function Home() {
  const { activeTab } = useStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Handle Google Calendar OAuth callback token from URL hash
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash.includes('gcal_token=')) {
        const token = hash.split('gcal_token=')[1];
        if (token) {
          localStorage.setItem('gcal_access_token', token);
          window.location.hash = '';
        }
      }
    }
  }, []);

  if (!hydrated) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <h1 className="font-display text-2xl font-semibold text-neutral-900 tracking-tight">Paperfold Co.</h1>
          <p className="text-sm text-neutral-400 mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <MobileFriendSheet />
          <TabNav />
          <div className="flex-1 overflow-hidden flex flex-col">
            {activeTab === 'profile' && <ProfileTab />}
            {activeTab === 'planner' && <BatchPlanner />}
            {activeTab === 'assistant' && <CardAssistant />}
          </div>
        </main>
      </div>
      <MobileNav />
      <AddFriendModal />
      <CardShopModal />
      <Toast />
    </div>
  );
}
