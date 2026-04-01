export function daysUntilBirthday(birthday: string): number {
  const today = new Date();
  const bday = new Date(birthday);
  const thisYear = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
  if (thisYear < today) {
    thisYear.setFullYear(today.getFullYear() + 1);
  }
  const diff = thisYear.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function urgencyColor(days: number): 'red' | 'amber' | 'green' {
  if (days <= 14) return 'red';
  if (days <= 30) return 'amber';
  return 'green';
}

export function urgencyDotClass(days: number): string {
  const color = urgencyColor(days);
  if (color === 'red') return 'bg-red-500';
  if (color === 'amber') return 'bg-amber-500';
  return 'bg-emerald-500';
}

export function urgencyBadgeClass(days: number): string {
  const color = urgencyColor(days);
  if (color === 'red') return 'bg-red-100 text-red-700';
  if (color === 'amber') return 'bg-amber-100 text-amber-700';
  return 'bg-emerald-100 text-emerald-700';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateFull(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getReminderDates(birthday: string) {
  const today = new Date();
  const bday = new Date(birthday);
  const thisYearBday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
  if (thisYearBday < today) {
    thisYearBday.setFullYear(today.getFullYear() + 1);
  }

  const orderDate = new Date(thisYearBday);
  orderDate.setDate(orderDate.getDate() - 14);

  const writeDate = new Date(thisYearBday);
  writeDate.setDate(writeDate.getDate() - 7);

  const mailDate = new Date(thisYearBday);
  mailDate.setDate(mailDate.getDate() - 5);

  return {
    order: orderDate.toISOString().split('T')[0],
    write: writeDate.toISOString().split('T')[0],
    mail: mailDate.toISOString().split('T')[0],
    birthday: thisYearBday.toISOString().split('T')[0],
  };
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  '#C17B5A', '#7B8F6A', '#6A8FAF', '#AF6A8F', '#8F6AAF',
  '#AF8F6A', '#5A7BC1', '#C15A7B', '#6AAF8F', '#8FAF6A',
];

export function getAvatarColor(index: number): string {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

export function getWeekRange(offset: number): { start: Date; end: Date } {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const start = new Date(today);
  start.setDate(today.getDate() - dayOfWeek + offset * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function generateId(): string {
  return crypto.randomUUID();
}
