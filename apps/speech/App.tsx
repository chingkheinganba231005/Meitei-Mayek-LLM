import { StatusBar } from 'expo-status-bar';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { APP } from './src/app';
import { download, PACK, packBytes, ready, remove } from './src/models';
import { ears, mouth } from './src/native';
import { ReadAloud } from './src/screens/ReadAloud';
import { Transcribe } from './src/screens/Transcribe';
import type { Progress } from './src/ui/Download';
import { Settings } from './src/ui/Settings';
import { C } from './src/ui/theme';

// One screen: Speech to Text in MeiteiLon STT, Text to Speech in MeiteiLon TTS.
export default function App() {
  const [haveSpeech, setHaveSpeech] = useState(() => ready());
  const [progress, setProgress] = useState<Progress>(null);
  const [dlError, setDlError] = useState('');
  const [settings, setSettings] = useState(false);
  const [fresh, setFresh] = useState(0);              // bumping it starts the screen afresh

  async function getSpeech() {
    if (progress) return;
    setDlError('');
    const total = packBytes();
    setProgress({ loaded: 0, total });
    activateKeepAwakeAsync('download').catch(() => {});
    try {
      await download(PACK, loaded => setProgress({ loaded, total }));
    } catch (e: any) {
      setDlError(e?.message ? `The download stopped: ${e.message}` : 'The download stopped. Please try again.');
    } finally {
      setProgress(null);
      setHaveSpeech(ready());
      deactivateKeepAwake('download').catch(() => {});
    }
  }

  async function removeSpeech() {
    setFresh(n => n + 1);                             // the screen using the model closes first
    await (APP === 'stt' ? ears.unload() : mouth.unload()).catch(() => {});
    remove(PACK);
    setHaveSpeech(ready());
  }

  const common = { active: true, haveSpeech, progress, dlError, onDownload: getSpeech, onSettings: () => setSettings(true) };
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['left', 'right', 'bottom']}>
        <StatusBar style="dark" />
        {/* Android draws the app edge to edge, so the window no longer shrinks for the keyboard: pad for it here. */}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          {APP === 'stt'
            ? <Transcribe key={`s${fresh}`} {...common} />
            : <ReadAloud key={`t${fresh}`} {...common} onPad={() => {}} />}
        </KeyboardAvoidingView>
        <Settings open={settings} onClose={() => setSettings(false)}
          haveSpeech={haveSpeech} downloading={!!progress} onDownload={getSpeech} onRemove={removeSpeech} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
});
