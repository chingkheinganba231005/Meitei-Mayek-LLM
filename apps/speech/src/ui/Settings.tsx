// Settings: the speech model on this phone, and about.

import { Alert, Linking, ScrollView, Text } from 'react-native';
import { APP, APP_NAME } from '../app';
import { gigabytes, packBytes } from '../models';
import { lastExit } from '../native';
import { LargeTitle, NavBar, NavText, Row, Section, Sheet } from './kit';
import { C, F } from './theme';

const VERSION: string = require('../../app.json').expo.version;
export const PRIVACY_URL = 'https://chingkheinganba-meiteilon-ai.static.hf.space/speech-privacy.html';
const CODE = 'https://github.com/chingkheinganba231005/Meitei-Mayek-LLM';

const ABOUT = APP === 'stt'
  ? 'Speech recognition runs on this phone, so it works without internet. Recordings are never sent anywhere.'
  : 'The voice runs on this phone, so it works without internet. What you type is never sent anywhere.';

export function Settings({ open, onClose, haveSpeech, downloading, onDownload, onRemove }: {
  open: boolean; onClose: () => void; haveSpeech: boolean; downloading: boolean; onDownload: () => void; onRemove: () => void;
}) {
  const exitLine = open ? lastExit(false) : '';
  const size = gigabytes(packBytes());

  function askRemoveSpeech() {
    Alert.alert('Remove the speech model from this phone?', `This frees ${size}. ${APP_NAME} won’t work until you download it again.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: onRemove },
    ]);
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <NavBar right={<NavText title="Done" bold onPress={onClose} />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <LargeTitle title="Settings" />
        <Section header="Speech model on this phone" footer={ABOUT}>
          {haveSpeech
            ? <Row title="Remove Speech Model" sub={size} danger onPress={askRemoveSpeech} />
            : <Row icon="download" title={downloading ? 'Downloading…' : 'Download Speech Model'} sub={size}
                onPress={downloading ? undefined : onDownload} chevron={!downloading} />}
        </Section>

        <Section header="About" footer={exitLine ? (
          <Text style={{ fontFamily: F.regular, fontSize: 12, lineHeight: 17, color: C.tertiary, marginHorizontal: 34, marginTop: 7 }}
            selectable>{exitLine}</Text>
        ) : undefined}>
          <Row title="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} chevron />
          <Row title="Source Code" onPress={() => Linking.openURL(CODE)} chevron />
          <Row title="Version" value={VERSION} />
        </Section>
      </ScrollView>
    </Sheet>
  );
}
