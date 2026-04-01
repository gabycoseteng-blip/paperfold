'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { CARD_DESIGNS, CATEGORIES, Category } from '@/lib/card-designs';
import { CardDesign } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

export default function CardShopModal() {
  const { shopOpen, closeShop, shopForFriends, friends, cart, addToCart, removeFromCart, placeOrder } = useStore();
  const [category, setCategory] = useState<Category>('all');
  const [selectedDesign, setSelectedDesign] = useState<CardDesign | null>(null);
  const [quantity, setQuantity] = useState(1);

  if (!shopOpen) return null;

  const friendNames = shopForFriends.map((id) => friends.find((f) => f.id === id)?.name).filter(Boolean);

  const filtered = category === 'all'
    ? CARD_DESIGNS
    : category === '3d'
    ? CARD_DESIGNS.filter((d) => d.is_3d)
    : CARD_DESIGNS.filter((d) => d.tags.includes(category));

  const subtotal = cart.reduce((sum, item) => sum + item.design.price_cents * item.quantity, 0);

  const handleAddToOrder = () => {
    if (!selectedDesign) return;
    addToCart({ design: selectedDesign, quantity, forFriends: shopForFriends });
    setSelectedDesign(null);
    setQuantity(shopForFriends.length || 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          <div>
            <h3 className="font-display text-lg font-semibold">Paperfold Card Shop</h3>
            {friendNames.length > 0 && (
              <p className="text-xs text-neutral-500 mt-0.5">
                Ordering for: {friendNames.join(', ')}
              </p>
            )}
          </div>
          <button onClick={closeShop} className="text-neutral-400 hover:text-neutral-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Main content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Filter bar */}
            <div className="flex flex-wrap gap-2 mb-6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                    category === cat
                      ? 'bg-terracotta text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {cat === '3d' ? '3D Pop-up' : cat}
                </button>
              ))}
            </div>

            {/* Card grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((design) => (
                <button
                  key={design.id}
                  onClick={() => { setSelectedDesign(design); setQuantity(shopForFriends.length || 1); }}
                  className="text-left border rounded-lg overflow-hidden hover:shadow-md transition-shadow group"
                  style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                >
                  {/* Card preview */}
                  <div className="aspect-[4/3] bg-gradient-to-br from-neutral-100 to-neutral-50 flex items-center justify-center relative">
                    <span className="font-display text-lg text-neutral-300">{design.name}</span>
                    {design.is_3d && (
                      <span className="absolute top-2 right-2 bg-terracotta text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        3D
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="text-sm font-medium text-neutral-900">{design.name}</h4>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-semibold text-terracotta">{formatPrice(design.price_cents)}</span>
                      <div className="flex gap-1">
                        {design.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 capitalize">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Detail drawer */}
          {selectedDesign && (
            <div className="w-80 border-l bg-neutral-50 overflow-y-auto flex-shrink-0 p-6" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
              <button
                onClick={() => setSelectedDesign(null)}
                className="text-xs text-neutral-400 hover:text-neutral-600 mb-4"
              >
                &larr; Back to cards
              </button>
              <div className="aspect-[4/3] bg-gradient-to-br from-neutral-100 to-neutral-50 rounded-lg flex items-center justify-center mb-4 relative">
                <span className="font-display text-xl text-neutral-300">{selectedDesign.name}</span>
                {selectedDesign.is_3d && (
                  <span className="absolute top-2 right-2 bg-terracotta text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    3D
                  </span>
                )}
              </div>
              <h4 className="font-display text-lg font-semibold text-neutral-900 mb-1">{selectedDesign.name}</h4>
              <p className="text-sm text-neutral-500 mb-3">{selectedDesign.description}</p>
              <div className="text-lg font-semibold text-terracotta mb-4">{formatPrice(selectedDesign.price_cents)}</div>

              {friendNames.length > 0 && (
                <div className="text-xs text-neutral-500 mb-4">
                  For: {friendNames.join(', ')}
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <label className="text-xs text-neutral-500">Qty:</label>
                <div className="flex items-center border rounded-lg" style={{ borderColor: 'rgba(0,0,0,0.12)' }}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-neutral-500 hover:text-neutral-900"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-sm font-medium min-w-[2rem] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1.5 text-neutral-500 hover:text-neutral-900"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToOrder}
                className="w-full bg-terracotta text-white py-2.5 rounded-lg text-sm font-medium hover:bg-terracotta-600 transition-colors"
              >
                Add to order
              </button>
            </div>
          )}
        </div>

        {/* Cart footer */}
        {cart.length > 0 && (
          <div className="border-t px-6 py-4 flex items-center justify-between flex-shrink-0" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
            <div className="text-sm text-neutral-600">
              {cart.length} item{cart.length > 1 ? 's' : ''} &middot;{' '}
              <span className="font-semibold text-neutral-900">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex gap-2">
              {cart.map((item) => (
                <span key={item.design.id} className="text-xs bg-neutral-100 px-2 py-1 rounded flex items-center gap-1">
                  {item.design.name} x{item.quantity}
                  <button onClick={() => removeFromCart(item.design.id)} className="text-neutral-400 hover:text-red-500 ml-1">&times;</button>
                </span>
              ))}
            </div>
            <button
              onClick={() => placeOrder(cart)}
              className="bg-terracotta text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-terracotta-600 transition-colors"
            >
              Place order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
