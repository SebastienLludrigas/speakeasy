This project will use the following high level technical stack, all on Firebase:

1. **Frontend**: TypeScript with React and Vite, in `app/`. It's a PWA (installable on a phone's home screen) and responsive, with one layout for phones and one for laptops. The interface is translated with i18next (French and English), and every visible string comes from the translation files.
2. **Backend**: Cloud Functions for Firebase (2nd gen) in TypeScript, in `functions/`, on the latest Node.js runtime they support. The backend stays small: it hands the browser short-lived tokens for the AI services, and it runs the session analysis, the voice generation and the transcription of imported files.
3. **Sign-in**: Firebase Authentication with Google. Only the owner's account may use the app; the allowed email is configuration, not code.
4. **Data**: Cloud Firestore, with security rules so that a user can only read and write their own data. Audio and imported files go in Cloud Storage for Firebase, with the same rule.
5. **Hosting**: Firebase Hosting.
6. **Voice conversation**: the Gemini Live API with a native-audio model. The browser streams audio straight to Gemini with a short-lived token minted by a Cloud Function, so the audio never goes through our backend and no API key reaches the browser. Check the current Gemini and Firebase documentation for the right model and the way to connect before writing the code.
7. **Session analysis**: a Gemini Flash model with structured outputs, called from a Cloud Function, turns a transcript into scores and corrections.
8. **Pronunciation**: Azure AI Speech pronunciation assessment, with phoneme granularity and prosody, through its browser SDK with a short-lived token minted by a Cloud Function. During a conversation, the microphone stream goes to Gemini and to Azure at the same time. In shadowing, Azure scores each try against the sentence's text.
9. **Shadowing audio**: Gemini's text-to-speech generates the native voice for generated sentences; Gemini transcribes imported files with timestamps, so a chosen sentence can be cut out. The intonation curves are computed in the browser from the audio, with a pitch-detection library.

Secrets live in Secret Manager through Firebase's function secrets, never in the code or in the repo. Locally, the emulators read them from `functions/.secret.local`, which git ignores.

Prefer popular, well-supported libraries to custom code, such as for the spaced-repetition scheduling, the charts, the pitch detection and the audio handling. Don't hand-roll what a mature library does well.

Commands are npm scripts in a `package.json` at the repo root, with `app/` and `functions/` as npm workspaces:

- `npm run dev` starts the app on the Firebase emulators (Auth, Firestore, Storage, Functions, Hosting)
- `npm test` runs all the tests and fails if any test fails
- `npm run deploy` deploys to Firebase

`docs/STATUS.md` says how to run the app.

Testing will cover:

1. Unit tests for the app and the functions, using Vitest
2. Tests of the Firestore and Storage security rules, using `@firebase/rules-unit-testing` on the emulators
3. End-to-end tests in a browser, in `e2e/`, using Playwright Test, against the emulators. They start everything themselves, so `npm test` needs nothing else running. They run in two browser engines: Chromium, for Chrome on the Mac, and WebKit with a phone viewport, because Chrome on the iPhone uses Apple's WebKit engine.

The tests never call a real model or AI service. Stand-ins replace Gemini and Azure in the tests and give scripted answers, so the tests are free, fast and always give the same result.