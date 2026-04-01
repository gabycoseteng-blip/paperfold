'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { daysUntilBirthday, getInitials, getAvatarColor } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_CHIPS = [
  'What should I write?',
  'Give me 3 opening lines',
  'What gift would they love?',
  'Suggest a card style',
];

export default function CardAssistant() {
  const { friends, selectedFriendId, chatHistories, setChatHistory } = useStore();
  const friend = friends.find((f) => f.id === selectedFriendId);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages: Message[] = useMemo(
    () => (friend ? (chatHistories[friend.id] || []) : []),
    [friend, chatHistories]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!friend) {
    return (
      <div className="flex-1 flex items-center justify-center text-neutral-400 text-sm">
        Select a friend to start the card assistant
      </div>
    );
  }

  const days = daysUntilBirthday(friend.birthday);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: text }];
    setChatHistory(friend.id, newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          friendContext: {
            name: friend.name,
            relationship: friend.relationship,
            birthday: friend.birthday,
            instagram: friend.instagram,
            notes: friend.notes,
            daysUntil: days,
          },
        }),
      });

      if (!res.ok) throw new Error('Chat failed');

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          // Parse SSE data
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  assistantMsg += parsed.content;
                  setChatHistory(friend.id, [...newMessages, { role: 'assistant', content: assistantMsg }]);
                }
              } catch {
                // Skip non-JSON lines
              }
            }
          }
        }
      }

      if (!assistantMsg) {
        // Fallback: try reading as plain JSON
        const data = await res.clone().json().catch(() => null);
        if (data?.content) {
          assistantMsg = data.content;
          setChatHistory(friend.id, [...newMessages, { role: 'assistant', content: assistantMsg }]);
        }
      }
    } catch {
      setChatHistory(friend.id, [
        ...newMessages,
        { role: 'assistant', content: 'Sorry, I had trouble responding. Please try again.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Context chips */}
      <div className="px-6 py-3 border-b flex flex-wrap gap-2" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 text-neutral-600">
          {friend.relationship || 'Friend'}
        </span>
        {friend.instagram && (
          <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 text-neutral-600">
            {friend.instagram}
          </span>
        )}
        <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 text-neutral-600">
          Birthday in {days}d
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-semibold mx-auto mb-3"
              style={{ backgroundColor: getAvatarColor(friend.color_index) }}
            >
              {getInitials(friend.name)}
            </div>
            <p className="text-sm text-neutral-500 mb-1">
              Card assistant for <span className="font-medium text-neutral-700">{friend.name}</span>
            </p>
            <p className="text-xs text-neutral-400">
              Get help writing the perfect birthday message, finding gift ideas, or choosing a card style.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-terracotta text-white rounded-br-md'
                  : 'bg-neutral-100 text-neutral-800 rounded-bl-md'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex justify-start">
            <div className="bg-neutral-100 text-neutral-800 px-4 py-2.5 rounded-2xl rounded-bl-md text-sm">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick chips */}
      {messages.length === 0 && (
        <div className="px-6 pb-2 flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => sendMessage(chip)}
              className="text-xs px-3 py-1.5 rounded-full border border-neutral-200 text-neutral-600 hover:border-terracotta hover:text-terracotta transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <form
          onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${friend.name}'s card...`}
            className="flex-1 px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
            style={{ borderColor: 'rgba(0,0,0,0.12)' }}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-terracotta text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-terracotta-600 transition-colors disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
