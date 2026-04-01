'use client';

import { useStore } from '@/lib/store';
import { daysUntilBirthday, getReminderDates, formatDateFull, getInitials, getAvatarColor, urgencyBadgeClass } from '@/lib/utils';
import { ReminderStep } from '@/lib/types';

export default function ProfileTab() {
  const { friends, selectedFriendId, updateFriend, setEditingFriend, completedReminders, toggleReminder, showToast } = useStore();
  const friend = friends.find((f) => f.id === selectedFriendId);

  if (!friend) {
    return (
      <div className="flex-1 flex items-center justify-center text-neutral-400 text-sm">
        Select a friend to view their profile
      </div>
    );
  }

  const days = daysUntilBirthday(friend.birthday);
  const dates = getReminderDates(friend.birthday);
  const completed = completedReminders[friend.id] || {};

  const steps: ReminderStep[] = [
    {
      type: 'order',
      label: 'Order card',
      date: dates.order,
      daysAway: daysUntilBirthday(dates.order + 'T00:00:00'),
      status: completed.order ? 'done' : daysUntilBirthday(dates.order + 'T00:00:00') <= 3 ? 'urgent' : 'upcoming',
      completed: !!completed.order,
    },
    {
      type: 'write',
      label: 'Write card',
      date: dates.write,
      daysAway: daysUntilBirthday(dates.write + 'T00:00:00'),
      status: completed.write ? 'done' : daysUntilBirthday(dates.write + 'T00:00:00') <= 3 ? 'urgent' : 'upcoming',
      completed: !!completed.write,
    },
    {
      type: 'mail',
      label: 'Mail card',
      date: dates.mail,
      daysAway: daysUntilBirthday(dates.mail + 'T00:00:00'),
      status: completed.mail ? 'done' : daysUntilBirthday(dates.mail + 'T00:00:00') <= 3 ? 'urgent' : 'upcoming',
      completed: !!completed.mail,
    },
    {
      type: 'birthday',
      label: 'Birthday!',
      date: dates.birthday,
      daysAway: days,
      status: days <= 0 ? 'done' : days <= 3 ? 'urgent' : 'upcoming',
      completed: days <= 0,
    },
  ];

  const handleCalendarAdd = async (step: ReminderStep) => {
    const token = localStorage.getItem('gcal_access_token');
    if (!token) {
      window.location.href = '/api/gcal/auth';
      return;
    }
    try {
      const res = await fetch('/api/gcal/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          title: `${step.label} — ${friend.name}`,
          date: step.date,
          description: `Paperfold reminder: ${step.label} for ${friend.name}'s birthday`,
        }),
      });
      if (res.ok) {
        showToast(`Added "${step.label}" to Google Calendar`);
      } else {
        showToast('Failed to add to calendar — try re-authorizing');
      }
    } catch {
      showToast('Calendar error — check your connection');
    }
  };

  const statusBadge = (step: ReminderStep) => {
    if (step.completed || step.status === 'done') {
      return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">Done</span>;
    }
    if (step.status === 'urgent') {
      return <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">Urgent</span>;
    }
    return <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium">Upcoming</span>;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full">
      {/* Friend header */}
      <div className="flex items-start gap-4 mb-8">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-semibold flex-shrink-0"
          style={{ backgroundColor: getAvatarColor(friend.color_index) }}
        >
          {getInitials(friend.name)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl font-semibold text-neutral-900">{friend.name}</h2>
            <button
              onClick={() => setEditingFriend(friend)}
              className="text-xs text-neutral-400 hover:text-terracotta transition-colors"
            >
              Edit
            </button>
          </div>
          {friend.relationship && (
            <span className="text-xs text-neutral-500 capitalize">{friend.relationship}</span>
          )}
          {friend.instagram && (
            <span className="text-xs text-neutral-400 ml-2">{friend.instagram}</span>
          )}
          <div className="mt-1">
            <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${urgencyBadgeClass(days)}`}>
              {days === 0 ? 'Today!' : `${days} day${days === 1 ? '' : 's'} away`}
            </span>
          </div>
        </div>
      </div>

      {/* Reminder timeline */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-neutral-700 mb-4">Reminder Timeline</h3>
        <div className="relative">
          {steps.map((step, i) => (
            <div key={step.type} className="flex gap-4 mb-0">
              {/* Vertical line + dot */}
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                  step.completed || step.status === 'done'
                    ? 'bg-emerald-500 border-emerald-500'
                    : step.status === 'urgent'
                    ? 'bg-red-500 border-red-500'
                    : 'bg-white border-neutral-300'
                }`} />
                {i < steps.length - 1 && (
                  <div className="w-px flex-1 bg-neutral-200 min-h-[48px]" />
                )}
              </div>
              {/* Content */}
              <div className="pb-6 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-neutral-900">{step.label}</span>
                  {statusBadge(step)}
                </div>
                <div className="text-xs text-neutral-500">
                  {formatDateFull(step.date)} &middot; {step.daysAway <= 0 ? 'Today' : `${step.daysAway}d away`}
                </div>
                <div className="flex gap-2 mt-2">
                  {step.type !== 'birthday' && (
                    <button
                      onClick={() => toggleReminder(friend.id, step.type as 'order' | 'write' | 'mail')}
                      className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                        step.completed
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'border-neutral-200 text-neutral-500 hover:border-terracotta hover:text-terracotta'
                      }`}
                    >
                      {step.completed ? '✓ Completed' : 'Mark done'}
                    </button>
                  )}
                  <button
                    onClick={() => handleCalendarAdd(step)}
                    className="text-xs px-2.5 py-1 rounded-md border border-neutral-200 text-neutral-500 hover:border-terracotta hover:text-terracotta transition-colors"
                  >
                    Add to Calendar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <h3 className="text-sm font-semibold text-neutral-700 mb-2">Notes</h3>
        <textarea
          defaultValue={friend.notes || ''}
          onBlur={(e) => updateFriend(friend.id, { notes: e.target.value })}
          rows={4}
          placeholder="Add notes about interests, gift ideas..."
          className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta resize-none"
          style={{ borderColor: 'rgba(0,0,0,0.12)' }}
        />
      </div>
    </div>
  );
}
