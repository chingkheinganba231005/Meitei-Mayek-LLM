// app.json, made into one of the two apps by EXPO_PUBLIC_APP (stt or tts), plus the version code of each
// Google Play upload, which comes from the build (VERSION_CODE).
//   stt  MeiteiLon STT, ai.meiteilon.stt: speech to text. Needs the microphone.
//   tts  MeiteiLon TTS, ai.meiteilon.tts: text to speech. No microphone or vibration: those permissions are taken out.
// Both need the internet only to download their speech model once.
const APPS = {
  stt: { name: 'MeiteiLon STT', package: 'ai.meiteilon.stt', mic: true },
  tts: { name: 'MeiteiLon TTS', package: 'ai.meiteilon.tts', mic: false },
};

module.exports = ({ config }) => {
  const app = APPS[process.env.EXPO_PUBLIC_APP];
  if (!app) throw new Error('Set EXPO_PUBLIC_APP to stt or tts to choose which app to build.');
  const mic = 'android.permission.RECORD_AUDIO';
  return {
    ...config,
    name: app.name,
    slug: `meiteilon-${process.env.EXPO_PUBLIC_APP}`,
    android: {
      ...config.android,
      package: app.package,
      versionCode: Number(process.env.VERSION_CODE || 1),
      permissions: app.mic ? [...config.android.permissions, mic] : config.android.permissions,
      // MeiteiLon TTS never records and never vibrates, so it doesn't ask for either.
      blockedPermissions: app.mic ? config.android.blockedPermissions
        : [...config.android.blockedPermissions, mic, 'android.permission.VIBRATE'],
    },
  };
};
