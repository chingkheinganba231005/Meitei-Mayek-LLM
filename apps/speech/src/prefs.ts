// The app's few settings, kept in a small JSON file in its own storage.

import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { DEFAULT_MOODS, isMood, type Mood } from './moods';

export type Prefs = {
  voice: 'F' | 'M';         // MeiteiLon TTS: the female or the male voice
  moodF: Mood;              // MeiteiLon TTS: how the female voice speaks: clear, relaxed, happy, sad…
  moodM: Mood;              // … and the male voice
  phoneKeyboard: boolean;   // type with the phone's own keyboard instead of the app's Meitei Mayek one
};

const DEFAULTS: Prefs = { voice: 'F', moodF: DEFAULT_MOODS.F, moodM: DEFAULT_MOODS.M, phoneKeyboard: false };
const file = () => new File(Paths.document, 'speech-prefs.json');

function read(): Prefs {
  try {
    const f = file();
    if (!f.exists) return { ...DEFAULTS };
    const v = JSON.parse(f.textSync());
    return {
      voice: v.voice === 'M' ? 'M' : 'F',
      moodF: isMood(v.moodF) ? v.moodF : DEFAULT_MOODS.F,
      moodM: isMood(v.moodM) ? v.moodM : DEFAULT_MOODS.M,
      phoneKeyboard: v.phoneKeyboard === true,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

let current: Prefs | null = null;
const listeners = new Set<() => void>();

export function getPrefs(): Prefs {
  return (current ||= read());
}

export function setPrefs(patch: Partial<Prefs>) {
  current = { ...getPrefs(), ...patch };
  try { Promise.resolve(file().write(JSON.stringify(current))).catch(() => {}); } catch {}
  listeners.forEach(l => l());
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, getPrefs);
}

// The mood of the voice that is chosen now, and choosing it.
export const moodOf = (p: Prefs): Mood => (p.voice === 'M' ? p.moodM : p.moodF);
export const setMood = (m: Mood) => setPrefs(getPrefs().voice === 'M' ? { moodM: m } : { moodF: m });
