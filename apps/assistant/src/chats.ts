// Conversations, kept on this phone only (a JSON file in the app's own storage, never backed up), so they
// can be opened again from Chats. The newest 100 are kept.

import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import type { Message } from './gemini';

export type SavedTurn = { role: 'user' | 'bot'; text: string; spoken?: boolean; question?: string; model?: string };
export type Chat = { id: string; title: string; updated: number; turns: SavedTurn[]; history: Message[] };

const MAX = 100;
const file = () => new File(Paths.document, 'assistant-chats.json');

let list: Chat[] | null = null;
const listeners = new Set<() => void>();

const str = (v: unknown) => typeof v === 'string';
function valid(c: any): c is Chat {
  return !!c && str(c.id) && str(c.title) && typeof c.updated === 'number' && Array.isArray(c.turns) && Array.isArray(c.history)
    && c.turns.every((t: any) => t && (t.role === 'user' || t.role === 'bot') && str(t.text))
    && c.history.every((m: any) => m && (m.role === 'user' || m.role === 'model') && str(m.text));
}

function read(): Chat[] {
  try {
    const f = file();
    if (!f.exists) return [];
    const v = JSON.parse(f.textSync());
    return Array.isArray(v) ? v.filter(valid) : [];
  } catch {
    return [];
  }
}

let writing: Promise<void> = Promise.resolve();
function write() {
  const text = JSON.stringify(list ?? []);
  writing = writing.then(() => { file().write(text); }).catch(() => {});
}

function changed(next: Chat[]) {
  list = next;
  write();
  listeners.forEach(l => l());
}

export const getChats = (): Chat[] => (list ||= read());
export const getChat = (id: string) => getChats().find(c => c.id === id) ?? null;

export function useChats(): Chat[] {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, getChats);
}

export const newChatId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Adds or replaces a conversation, newest first.
export function saveChat(chat: Chat) {
  if (!chat.turns.length) return;
  changed([chat, ...getChats().filter(c => c.id !== chat.id)].slice(0, MAX));
}

export const deleteChat = (id: string) => changed(getChats().filter(c => c.id !== id));
export const deleteAllChats = () => changed([]);

// "Today, 3:41 PM", "Yesterday", "Mon", "12 Dec 2026"
export function when(t: number, now = Date.now()): string {
  const d = new Date(t), n = new Date(now);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(n) - day(d)) / 86_400_000);
  if (days <= 0) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (days === 1) return 'Yesterday';
  if (days < 7) return d.toLocaleDateString([], { weekday: 'long' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}
