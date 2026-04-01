'use client';

import { useEffect } from 'react';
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
