'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { useAuthGuard } from '@/lib/use-auth-guard';
import { api } from '@/lib/api';
import { ChatMessage } from '@/lib/types';

export default function ChatPage() {
  useAuthGuard();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.chatHistory().then(setMessages).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text, createdAt: new Date().toISOString() }]);
    setSending(true);
    try {
      const { reply } = await api.sendChatMessage(text);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply, createdAt: new Date().toISOString() }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err instanceof Error ? `Error: ${err.message}` : 'Something went wrong.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <AppShell title="Chat with CEO-001">
      <div className="mx-auto flex h-full max-w-2xl flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto pb-4">
          {messages.length === 0 && (
            <p className="text-sm text-zinc-500">
              Say hello to CEO-001. It will turn your requests into tasks and delegate them.
            </p>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-4 py-2 text-sm ${
                msg.role === 'user'
                  ? 'ml-auto bg-accent text-white'
                  : 'bg-panel dark:bg-panel-dark'
              }`}
            >
              {msg.content}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="flex gap-2 border-t border-border pt-4 dark:border-border-dark">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message CEO-001..."
            className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
          />
          <button
            type="submit"
            disabled={sending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {sending ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
