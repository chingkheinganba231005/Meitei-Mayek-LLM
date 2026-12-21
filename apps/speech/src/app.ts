// Which of the two apps this build is. Both are made from this code:
//   MeiteiLon STT  speech to text: speak Manipuri, get Meitei Mayek text (MeiteiLon STT, on the phone)
//   MeiteiLon TTS  text to speech: type Meitei Mayek, hear it in a Manipuri voice (MeiteiLon TTS, on the phone)
// Chosen by EXPO_PUBLIC_APP when the app is built (stt or tts; app.config.js reads the same variable).

export type AppKind = 'stt' | 'tts';
export const APP: AppKind = process.env.EXPO_PUBLIC_APP === 'tts' ? 'tts' : 'stt';
export const APP_NAME = APP === 'stt' ? 'MeiteiLon STT' : 'MeiteiLon TTS';
