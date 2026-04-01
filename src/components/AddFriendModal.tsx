'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';

export default function AddFriendModal() {
  const { addFriendOpen, setAddFriendOpen, addFriend, editingFriend, setEditingFriend, updateFriend, deleteFriend } = useStore();
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [relationship, setRelationship] = useState('');
  const [instagram, setInstagram] = useState('');
  const [notes, setNotes] = useState('');

  const isEditing = !!editingFriend;

  useEffect(() => {
    if (editingFriend) {
      setName(editingFriend.name);
      setBirthday(editingFriend.birthday);
      setRelationship(editingFriend.relationship || '');
      setInstagram(editingFriend.instagram || '');
      setNotes(editingFriend.notes || '');
    } else {
      setName('');
      setBirthday('');
      setRelationship('');
      setInstagram('');
      setNotes('');
    }
  }, [editingFriend, addFriendOpen]);

  if (!addFriendOpen && !editingFriend) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !birthday) return;

    if (isEditing) {
      updateFriend(editingFriend.id, { name, birthday, relationship, instagram, notes });
      setEditingFriend(null);
    } else {
      addFriend({
        name,
        birthday,
        relationship,
        instagram,
        notes,
        color_index: Math.floor(Math.random() * 10),
      });
      setAddFriendOpen(false);
    }
  };

  const handleClose = () => {
    setAddFriendOpen(false);
    setEditingFriend(null);
  };

  const handleDelete = () => {
    if (editingFriend && confirm('Remove this friend?')) {
      deleteFriend(editingFriend.id);
      setEditingFriend(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          <h3 className="font-display text-lg font-semibold">{isEditing ? 'Edit Friend' : 'Add Friend'}</h3>
          <button onClick={handleClose} className="text-neutral-400 hover:text-neutral-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
              style={{ borderColor: 'rgba(0,0,0,0.12)' }}
              placeholder="Friend's name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Birthday *</label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
              style={{ borderColor: 'rgba(0,0,0,0.12)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Relationship</label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
              style={{ borderColor: 'rgba(0,0,0,0.12)' }}
            >
              <option value="">Select...</option>
              <option value="friend">Friend</option>
              <option value="family">Family</option>
              <option value="partner">Partner</option>
              <option value="coworker">Coworker</option>
              <option value="acquaintance">Acquaintance</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Instagram handle</label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
              style={{ borderColor: 'rgba(0,0,0,0.12)' }}
              placeholder="@handle"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta resize-none"
              style={{ borderColor: 'rgba(0,0,0,0.12)' }}
              placeholder="Interests, gift ideas, etc."
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-terracotta text-white py-2.5 rounded-lg text-sm font-medium hover:bg-terracotta-600 transition-colors"
            >
              {isEditing ? 'Save Changes' : 'Add Friend'}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
