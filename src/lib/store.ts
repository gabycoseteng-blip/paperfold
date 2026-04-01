'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Friend, CartItem, CardOrder, TabType } from './types';
import { generateId } from './utils';

interface CompletedReminders {
  [friendId: string]: {
    order?: boolean;
    write?: boolean;
    mail?: boolean;
  };
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AppState {
  // Friends
  friends: Friend[];
  selectedFriendId: string | null;
  addFriend: (friend: Omit<Friend, 'id' | 'created_at'>) => void;
  updateFriend: (id: string, data: Partial<Friend>) => void;
  deleteFriend: (id: string) => void;
  selectFriend: (id: string | null) => void;

  // Tabs
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;

  // Completed reminders
  completedReminders: CompletedReminders;
  toggleReminder: (friendId: string, type: 'order' | 'write' | 'mail') => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (designId: string) => void;
  clearCart: () => void;
  shopOpen: boolean;
  shopForFriends: string[];
  openShop: (friendIds: string[]) => void;
  closeShop: () => void;

  // Orders
  orders: CardOrder[];
  placeOrder: (items: CartItem[]) => void;

  // Chat history per friend
  chatHistories: { [friendId: string]: ChatMessage[] };
  setChatHistory: (friendId: string, messages: ChatMessage[]) => void;

  // Batch planner
  batchMode: 'order' | 'mail';
  setBatchMode: (mode: 'order' | 'mail') => void;
  weekOffset: number;
  setWeekOffset: (offset: number) => void;
  batchSelected: string[];
  toggleBatchSelect: (friendId: string) => void;
  selectAllBatch: (ids: string[]) => void;
  clearBatchSelection: () => void;
  markBatchDone: () => void;

  // Toast
  toast: { message: string; visible: boolean };
  showToast: (message: string) => void;

  // Add friend modal
  addFriendOpen: boolean;
  setAddFriendOpen: (open: boolean) => void;
  editingFriend: Friend | null;
  setEditingFriend: (friend: Friend | null) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      friends: [],
      selectedFriendId: null,
      addFriend: (data) => {
        const friend: Friend = {
          ...data,
          id: generateId(),
          created_at: new Date().toISOString(),
        };
        set((s) => ({ friends: [...s.friends, friend], selectedFriendId: friend.id }));
      },
      updateFriend: (id, data) => {
        set((s) => ({
          friends: s.friends.map((f) => (f.id === id ? { ...f, ...data } : f)),
        }));
      },
      deleteFriend: (id) => {
        set((s) => ({
          friends: s.friends.filter((f) => f.id !== id),
          selectedFriendId: s.selectedFriendId === id ? null : s.selectedFriendId,
        }));
      },
      selectFriend: (id) => set({ selectedFriendId: id }),

      activeTab: 'profile',
      setActiveTab: (tab) => set({ activeTab: tab }),

      completedReminders: {},
      toggleReminder: (friendId, type) => {
        set((s) => ({
          completedReminders: {
            ...s.completedReminders,
            [friendId]: {
              ...s.completedReminders[friendId],
              [type]: !s.completedReminders[friendId]?.[type],
            },
          },
        }));
      },

      cart: [],
      addToCart: (item) => {
        set((s) => {
          const existing = s.cart.find((c) => c.design.id === item.design.id);
          if (existing) {
            return {
              cart: s.cart.map((c) =>
                c.design.id === item.design.id
                  ? { ...c, quantity: c.quantity + item.quantity }
                  : c
              ),
            };
          }
          return { cart: [...s.cart, item] };
        });
      },
      removeFromCart: (designId) => {
        set((s) => ({ cart: s.cart.filter((c) => c.design.id !== designId) }));
      },
      clearCart: () => set({ cart: [] }),
      shopOpen: false,
      shopForFriends: [],
      openShop: (friendIds) => set({ shopOpen: true, shopForFriends: friendIds }),
      closeShop: () => set({ shopOpen: false, cart: [] }),

      orders: [],
      placeOrder: (items) => {
        const newOrders: CardOrder[] = items.map((item) => ({
          id: generateId(),
          friend_id: item.forFriends[0] || null,
          card_design_id: item.design.id,
          status: 'placed',
          quantity: item.quantity,
          ordered_at: new Date().toISOString(),
          mailed_at: null,
          card_name: item.design.name,
        }));
        set((s) => ({ orders: [...s.orders, ...newOrders], cart: [], shopOpen: false }));
        get().showToast(`Order placed for ${items.length} card${items.length > 1 ? 's' : ''}!`);
      },

      chatHistories: {},
      setChatHistory: (friendId, messages) => {
        set((s) => ({
          chatHistories: { ...s.chatHistories, [friendId]: messages },
        }));
      },

      batchMode: 'order',
      setBatchMode: (mode) => set({ batchMode: mode }),
      weekOffset: 0,
      setWeekOffset: (offset) => set({ weekOffset: offset }),
      batchSelected: [],
      toggleBatchSelect: (friendId) => {
        set((s) => ({
          batchSelected: s.batchSelected.includes(friendId)
            ? s.batchSelected.filter((id) => id !== friendId)
            : [...s.batchSelected, friendId],
        }));
      },
      selectAllBatch: (ids) => set({ batchSelected: ids }),
      clearBatchSelection: () => set({ batchSelected: [] }),
      markBatchDone: () => {
        const { batchSelected, batchMode, completedReminders } = get();
        const updated = { ...completedReminders };
        batchSelected.forEach((id) => {
          updated[id] = { ...updated[id], [batchMode]: true };
        });
        set({ completedReminders: updated, batchSelected: [] });
        get().showToast(`Marked ${batchSelected.length} as done`);
      },

      toast: { message: '', visible: false },
      showToast: (message) => {
        set({ toast: { message, visible: true } });
        setTimeout(() => set({ toast: { message: '', visible: false } }), 3000);
      },

      addFriendOpen: false,
      setAddFriendOpen: (open) => set({ addFriendOpen: open }),
      editingFriend: null,
      setEditingFriend: (friend) => set({ editingFriend: friend }),
    }),
    {
      name: 'paperfold-store',
      partialize: (state) => ({
        friends: state.friends,
        completedReminders: state.completedReminders,
        orders: state.orders,
        chatHistories: state.chatHistories,
      }),
    }
  )
);
