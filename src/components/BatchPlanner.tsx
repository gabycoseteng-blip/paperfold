'use client';

import { useStore } from '@/lib/store';
import { daysUntilBirthday, getReminderDates, urgencyBadgeClass, formatDate, getWeekRange, getInitials, getAvatarColor } from '@/lib/utils';

export default function BatchPlanner() {
  const {
    friends, batchMode, setBatchMode, weekOffset, setWeekOffset,
    batchSelected, toggleBatchSelect, selectAllBatch, clearBatchSelection,
    markBatchDone, completedReminders, openShop, showToast,
  } = useStore();

  const { start, end } = getWeekRange(weekOffset);

  // Find friends whose relevant deadline falls in this week
  const friendsInWeek = friends.filter((friend) => {
    const dates = getReminderDates(friend.birthday);
    const dateStr = batchMode === 'order' ? dates.order : dates.mail;
    const d = new Date(dateStr);
    return d >= start && d <= end;
  });

  const doneCount = friendsInWeek.filter((f) => completedReminders[f.id]?.[batchMode]).length;

  const handleCalendarBatch = async () => {
    const token = localStorage.getItem('gcal_access_token');
    if (!token) {
      window.location.href = '/api/gcal/auth';
      return;
    }

    for (const friendId of batchSelected) {
      const friend = friends.find((f) => f.id === friendId);
      if (!friend) continue;
      const dates = getReminderDates(friend.birthday);
      const date = batchMode === 'order' ? dates.order : dates.mail;
      const label = batchMode === 'order' ? 'Order card' : 'Mail card';

      await fetch('/api/gcal/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          title: `${label} — ${friend.name}`,
          date,
          description: `Paperfold reminder: ${label} for ${friend.name}'s birthday`,
        }),
      });
    }
    showToast(`Added ${batchSelected.length} events to calendar`);
  };

  const weekLabel = () => {
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', opts)} — ${end.toLocaleDateString('en-US', opts)}`;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full">
      <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-6">Batch Planner</h2>

      {/* Mode toggle */}
      <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-1 mb-6 w-fit">
        <button
          onClick={() => setBatchMode('order')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            batchMode === 'order' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
          }`}
        >
          Order cards
        </button>
        <button
          onClick={() => setBatchMode('mail')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            batchMode === 'mail' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
          }`}
        >
          Mail cards
        </button>
      </div>

      {/* Week navigator */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setWeekOffset(weekOffset - 1)} className="text-neutral-400 hover:text-neutral-600 p-1">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <div className="text-sm font-medium text-neutral-700">
          {weekOffset === 0 ? 'This week' : weekLabel()}
        </div>
        <button onClick={() => setWeekOffset(weekOffset + 1)} className="text-neutral-400 hover:text-neutral-600 p-1">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-4 text-xs text-neutral-500 mb-4 px-1">
        <span>{friendsInWeek.length} due this week</span>
        <span className="text-neutral-300">|</span>
        <span>{batchSelected.length} selected</span>
        <span className="text-neutral-300">|</span>
        <span>{doneCount} done</span>
      </div>

      {/* Select all */}
      {friendsInWeek.length > 0 && (
        <button
          onClick={() => {
            const allIds = friendsInWeek.map((f) => f.id);
            if (batchSelected.length === allIds.length) {
              clearBatchSelection();
            } else {
              selectAllBatch(allIds);
            }
          }}
          className="text-xs text-terracotta hover:text-terracotta-700 mb-3 font-medium"
        >
          {batchSelected.length === friendsInWeek.length ? 'Deselect all' : 'Select all'}
        </button>
      )}

      {/* Friend rows */}
      {friendsInWeek.length === 0 ? (
        <div className="text-center py-12 text-sm text-neutral-400">
          No {batchMode === 'order' ? 'order' : 'mail'} deadlines this week.
          <br />
          Try navigating to a different week.
        </div>
      ) : (
        <div className="space-y-2 mb-6">
          {friendsInWeek.map((friend) => {
            const dates = getReminderDates(friend.birthday);
            const dateStr = batchMode === 'order' ? dates.order : dates.mail;
            const days = daysUntilBirthday(friend.birthday);
            const isDone = completedReminders[friend.id]?.[batchMode];
            const isSelected = batchSelected.includes(friend.id);

            return (
              <label
                key={friend.id}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  isSelected ? 'border-terracotta bg-terracotta-50' : 'border-transparent bg-neutral-50 hover:bg-neutral-100'
                } ${isDone ? 'opacity-50' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleBatchSelect(friend.id)}
                  className="accent-terracotta"
                />
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                  style={{ backgroundColor: getAvatarColor(friend.color_index) }}
                >
                  {getInitials(friend.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-neutral-900 truncate">{friend.name}</div>
                  <div className="text-xs text-neutral-500">{formatDate(dateStr)}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${urgencyBadgeClass(days)}`}>
                  {isDone ? 'Done' : `${days}d`}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* Action bar */}
      {batchSelected.length > 0 && (
        <div className="sticky bottom-0 bg-white border-t py-4 flex items-center gap-3" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          <button
            onClick={handleCalendarBatch}
            className="px-4 py-2 border rounded-lg text-sm font-medium text-neutral-700 hover:border-terracotta hover:text-terracotta transition-colors"
            style={{ borderColor: 'rgba(0,0,0,0.12)' }}
          >
            Add to calendar
          </button>
          {batchMode === 'order' && (
            <button
              onClick={() => openShop(batchSelected)}
              className="px-4 py-2 bg-terracotta text-white rounded-lg text-sm font-medium hover:bg-terracotta-600 transition-colors"
            >
              Order cards
            </button>
          )}
          <button
            onClick={markBatchDone}
            className="px-4 py-2 border rounded-lg text-sm font-medium text-neutral-700 hover:border-emerald-500 hover:text-emerald-600 transition-colors"
            style={{ borderColor: 'rgba(0,0,0,0.12)' }}
          >
            Mark done
          </button>
        </div>
      )}
    </div>
  );
}
