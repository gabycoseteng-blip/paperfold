'use client';

import { useStore } from '@/lib/store';

export default function Toast() {
  const { toast } = useStore();

  if (!toast.visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div className="bg-neutral-900 text-white px-5 py-3 rounded-lg shadow-lg text-sm font-medium">
        {toast.message}
      </div>
    </div>
  );
}
