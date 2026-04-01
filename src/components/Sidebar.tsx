'use client';

import { useStore } from '@/lib/store';
import { daysUntilBirthday, urgencyDotClass, getInitials, getAvatarColor, formatDate } from '@/lib/utils';

export default function Sidebar() {
  const { friends, selectedFriendId, selectFriend, setAddFriendOpen, setActiveTab } = useStore();

  const sorted = [...friends].sort((a, b) => daysUntilBirthday(a.birthday) - daysUntilBirthday(b.birthday));

  return (
    <aside className="w-72 border-r bg-white flex flex-col h-full hidden md:flex" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <h2 className="text-sm font-semibold text-neutral-700">Friends</h2>
        <button
          onClick={() => setAddFriendOpen(true)}
          className="text-xs font-medium text-terracotta hover:text-terracotta-700 transition-colors"
        >
          + Add friend
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 && (
          <div className="p-6 text-center text-sm text-neutral-400">
            No friends added yet.
            <br />
            <button
              onClick={() => setAddFriendOpen(true)}
              className="text-terracotta hover:underline mt-2 inline-block"
            >
              Add your first friend
            </button>
          </div>
        )}
        {sorted.map((friend) => {
          const days = daysUntilBirthday(friend.birthday);
          const isSelected = selectedFriendId === friend.id;
          return (
            <button
              key={friend.id}
              onClick={() => { selectFriend(friend.id); setActiveTab('profile'); }}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${
                isSelected ? 'bg-terracotta-50' : 'hover:bg-neutral-50'
              }`}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                style={{ backgroundColor: getAvatarColor(friend.color_index) }}
              >
                {getInitials(friend.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-neutral-900 truncate">{friend.name}</div>
                <div className="text-xs text-neutral-500">{formatDate(friend.birthday)} &middot; {days}d away</div>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${urgencyDotClass(days)}`} />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
