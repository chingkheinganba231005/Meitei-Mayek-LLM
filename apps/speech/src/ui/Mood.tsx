// Picking the voice's mood. Each choice is read out in a short sample when speech is on the phone.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, ScrollView } from 'react-native';
import { FEELINGS, SAMPLE, STYLES, type Mood } from '../moods';
import { mouth, play, stopPlaying } from '../native';
import { moodOf, setMood, usePrefs } from '../prefs';
import { Icon } from './icons';
import { LargeTitle, NavBar, Row, Section } from './kit';
import { C } from './theme';

export function MoodPicker({ left, right, haveSpeech }: { left?: ReactNode; right?: ReactNode; haveSpeech: boolean }) {
  const prefs = usePrefs();
  const mood = moodOf(prefs);
  const [making, setMaking] = useState<Mood | null>(null);
  const run = useRef(0);
  const sampled = useRef(false);

  useEffect(() => () => {                                    // closed: stop the sample
    if (!sampled.current) return;
    run.current++;
    mouth.cancel();
    stopPlaying();
  }, []);

  async function pick(m: Mood) {
    setMood(m);
    if (!haveSpeech) return;
    const mine = ++run.current;
    sampled.current = true;
    mouth.cancel();
    stopPlaying();
    setMaking(m);
    try {
      const wav = await mouth.speak(SAMPLE, prefs.voice, m);
      if (mine !== run.current) return;
      setMaking(null);
      await play(wav);
    } catch {
      // cancelled by the next tap, or the sample failed: the mood is still chosen
    } finally {
      if (mine === run.current) setMaking(null);
    }
  }

  const mark = (m: Mood) => making === m ? <ActivityIndicator color={C.tertiary} />
    : mood === m ? <Icon name="tick" size={22} color={C.tint} /> : null;

  return (
    <>
      <NavBar left={left} right={right} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <LargeTitle title="Mood" sub={`How the ${prefs.voice === 'M' ? 'male' : 'female'} voice sounds.${haveSpeech ? ' Tap one to hear it.' : ''}`} />
        <Section header="Way of speaking">
          {STYLES.map(m => (
            <Row key={m.id} title={m.name} sub={m.sub} right={mark(m.id)} onPress={() => pick(m.id)}
              a11y={`${m.name}${mood === m.id ? ', selected' : ''}`} />
          ))}
        </Section>
        <Section header="Feeling" footer="The female and male voices each keep their own mood.">
          {FEELINGS.map(m => (
            <Row key={m.id} title={m.name} right={mark(m.id)} onPress={() => pick(m.id)}
              a11y={`${m.name}${mood === m.id ? ', selected' : ''}`} />
          ))}
        </Section>
      </ScrollView>
    </>
  );
}
