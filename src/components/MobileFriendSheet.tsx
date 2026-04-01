'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { daysUntilBirthday, urgencyDotClass, getInitials, getAvatarColor } from '@/lib/utils';

export default function MobileFriendSheet() {
  const [open, setOpen] = useState(false);
  const { friends, selectedFriendId, selectFriend, setActiveTab } = useStore();

  const sorted = [...friends].sort((a, b) => daysUntilBirthday(a.birthday) - daysUntilBirthday(b.birthday));
  const selectedFriend = friends.find((f) => f.id === selectedFriendId);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 bg-white border-b flex items-center justify-between"
        style={{ borderColor: 'rgba(0,0,0,0.08)' }}
      >
        <span className="text-sm font-medium text-neutral-700">
          {selectedFriend ? selectedFriend.name : 'Select a friend'}
        </span>
        <svg className={`w-4 h-4 text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="bg-white border-b max-h-64 overflow-y-auto" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          {sorted.map((friend) => {
            const days = daysUntilBirthday(friend.birthday);
            return (
              <button
                key={friend.id}
                onClick={() => { selectFriend(friend.id); setActiveTab('profile'); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 flex items-center gap-3 ${
                  selectedFriendId === friend.id ? 'bg-terracotta-50' : 'hover:bg-neutral-50'
                }`}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold"
                  style={{ backgroundColor: getAvatarColor(friend.color_index) }}
                >
                  {getInitials(friend.name)}
                </div>
                <span className="text-sm text-neutral-800 flex-1">{friend.name}</span>
                <span className="text-xs text-neutral-500">{days}d</span>
                <span className={`w-2 h-2 rounded-full ${urgencyDotClass(days)}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
