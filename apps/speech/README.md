# MeiteiLon STT and MeiteiLon TTS for Android

Two small apps that work without internet, built from this one folder:

| | MeiteiLon STT | MeiteiLon TTS |
|---|---|---|
| Does | Speech to text: speak Manipuri and it is written down in Meitei Mayek | Text to speech: type Meitei Mayek and hear it read out |
| Model | MeiteiLon STT, int8 ONNX, with the character language model decoder | MeiteiLon TTS, four ONNX graphs, female or male voice in eight moods |
| Download | 1.0 GB, once | 0.3 GB, once |
| Package | `ai.meiteilon.stt` | `ai.meiteilon.tts` |
| Permissions | internet (for the one download), microphone, vibration | internet (for the one download) |

The model is downloaded once inside the app from a pinned revision on Hugging Face, and each file is checked
against its SHA-256 before it is used. After that, everything runs on the phone: recordings and typed text
never leave it. No accounts, ads or analytics. [Privacy policy](https://chingkheinganba-meiteilon-ai.static.hf.space/speech-privacy.html).

The keyboard is the app's own Meitei Mayek keyboard by default, with Manipuri typed in English letters one
tap away, or the phone's own keyboard. Builds are for 64-bit (arm64) phones, Android 7 or newer.

## Which app is built

`EXPO_PUBLIC_APP` chooses the app: `stt` or `tts`. `app.config.js` sets the name, the package and the
permissions from it (the microphone is blocked in MeiteiLon TTS), and the app shows only that one screen.

## Builds

GitHub Actions builds both apps on every change to `apps/speech` (workflow **MeiteiLon STT and TTS**):

- **MeiteiLon-STT.apk** and **MeiteiLon-TTS.apk**: install directly on a phone.
- **MeiteiLon-STT.aab** and **MeiteiLon-TTS.aab**: the bundles for Google Play.

Each build checks the app's manifest (name, backups, plain HTTP, debuggable, permissions, exported
components), runs `npm audit` on what ships, and checks that the native libraries are 16 KB aligned, as
Google Play requires. Builds are signed with the upload key from the repository secrets
`UPLOAD_KEYSTORE_BASE64` and `UPLOAD_KEYSTORE_PASSWORD`. The version code is the workflow run number.

## Build from source

```bash
cd apps/speech
npm ci
EXPO_PUBLIC_APP=stt npx expo run:android    # or tts
```

`npx expo prebuild` writes the `android/` project from `app.json`, `app.config.js` and `plugins/`; it is
not kept in git. Run `npx expo prebuild --clean` when switching between `stt` and `tts`.
