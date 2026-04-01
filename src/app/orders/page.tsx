'use client';

import Header from '@/components/Header';
import MobileNav from '@/components/MobileNav';
import Toast from '@/components/Toast';
import { useStore } from '@/lib/store';
import { formatDateFull, formatPrice } from '@/lib/utils';
import { CARD_DESIGNS } from '@/lib/card-designs';
import Link from 'next/link';

export default function OrdersPage() {
  const { orders, friends } = useStore();

  // Group orders by date
  const grouped: { [date: string]: typeof orders } = {};
  orders.forEach((order) => {
    const date = order.ordered_at.split('T')[0];
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(order);
  });

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1 overflow-y-auto p-6 pb-24 md:pb-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-2xl font-semibold text-neutral-900">Order History</h1>
            <Link href="/" className="text-sm text-terracotta hover:text-terracotta-700 transition-colors">
              &larr; Dashboard
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              </div>
              <p className="text-sm text-neutral-500 mb-1">No orders yet</p>
              <p className="text-xs text-neutral-400">Orders placed through the card shop will appear here.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {sortedDates.map((date) => (
                <div key={date}>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                    {formatDateFull(date)}
                  </h3>
                  <div className="space-y-2">
                    {grouped[date].map((order) => {
                      const card = CARD_DESIGNS.find((d) => d.id === order.card_design_id);
                      const friend = friends.find((f) => f.id === order.friend_id);

                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-lg border p-4 flex items-center gap-4"
                          style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-neutral-100 to-neutral-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] text-neutral-300 font-display">{card?.name?.split(' ')[0] || '?'}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-neutral-900">
                              {card?.name || order.card_name || 'Unknown card'}
                            </div>
                            <div className="text-xs text-neutral-500">
                              {friend ? `For ${friend.name}` : 'Friend removed'} &middot; Qty: {order.quantity}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-sm font-semibold text-neutral-900">
                              {card ? formatPrice(card.price_cents * order.quantity) : '—'}
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              order.status === 'placed' ? 'bg-amber-100 text-amber-700' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                              'bg-emerald-100 text-emerald-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <MobileNav />
      <Toast />
    </div>
  );
}
