// The moods the voice can speak in: styles MeiteiLon TTS was trained on. Each was checked by reading
// test sentences in it with both voices and having MeiteiLon STT write them back down.

export type Mood = 'NEWS' | 'CONV' | 'BOOK' | 'HAPPY' | 'SAD' | 'SURPRISE' | 'ANGER' | 'FEAR';

export const STYLES: { id: Mood; name: string; sub: string }[] = [
  { id: 'NEWS', name: 'Clear', sub: 'Steady, like a newsreader' },
  { id: 'CONV', name: 'Relaxed', sub: 'Like talking with a friend' },
  { id: 'BOOK', name: 'Storyteller', sub: 'Slow and warm, like reading a book' },
];

export const FEELINGS: { id: Mood; name: string }[] = [
  { id: 'HAPPY', name: 'Happy' },
  { id: 'SAD', name: 'Sad' },
  { id: 'SURPRISE', name: 'Surprised' },
  { id: 'ANGER', name: 'Angry' },
  { id: 'FEAR', name: 'Scared' },
];

// Each voice keeps its own mood. They start as Happy for the female voice and Storyteller for the male one.
export const DEFAULT_MOODS: Record<'F' | 'M', Mood> = { F: 'HAPPY', M: 'BOOK' };
export const isMood = (v: unknown): v is Mood => [...STYLES, ...FEELINGS].some(m => m.id === v);
export const moodName = (m: Mood) => [...STYLES, ...FEELINGS].find(x => x.id === m)?.name ?? 'Clear';

// Read out when a mood is picked: "My mother is cooking rice."
export const SAMPLE = 'ꯑꯩꯒꯤ ꯃꯃꯥꯅ ꯆꯥꯛ ꯊꯣꯡꯂꯤ꯫';
