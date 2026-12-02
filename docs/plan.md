# Plan: building the Speakeasy MVP

How to build what `docs/spec.md` describes, for the intent in `docs/intent.md`. Written on 2026-11-30, updated on 2026-12-01 after a review and the owner's four decisions (spec, A16 to A19), and on 2026-12-02 with the owner's three decisions from phase 1 (spec, A20 to A22). What is built so far is in `docs/STATUS.md`; this plan contains no code.

The work is cut into nine phases, the nine increments of the spec's build order. Phase 2 proves the conversation on the iPhone and the Mac with no design at all, and ends with a gate: the owner reads the results for each risk of the spec's Concerns group B and decides whether the design stands. No screen is tuned against the mockups before that gate.

## Files that change

Almost every file is new. Paths follow the spec's "Layout of the repo". Unit tests sit next to the file they test, as `*.test.ts`. The number is the phase that creates the file; later phases add to it.

**Existing files**

| File | Change | Phase |
|---|---|---|
| `docs/STATUS.md` | Updated at the end of every phase: what is done, how to run the app, how to find the traces, the results of the phase 2 gate | all |
| `docs/spec.md` | Only if the phase 2 gate takes a fallback: the design is corrected before phase 3 starts | 2 |
| `AGENTS.md` | Two lines pointing to `docs/spec.md` and `docs/plan.md` | 1 |
| `.gitignore` | Only if a tool adds a folder it doesn't cover yet | 1 |

Not touched: `docs/intent.md`, `docs/TECH_STACK.md`, `docs/mockups/`, `README.md`, the brand skill.

**Root**

| File | What it holds | Phase |
|---|---|---|
| `package.json`, `package-lock.json` | The workspaces (`app/`, `functions/`) and the three scripts: `dev`, `test`, `deploy` | 1 |
| `tsconfig.base.json` | Strict TypeScript, shared by both sides | 1 |
| `firebase.json`, `.firebaserc` | Emulators (Auth, Firestore, Storage, Functions, Hosting), hosting, the region | 1 |
| `firestore.rules`, `storage.rules` | Own data only, with the `allowed` claim. Storage gets a size and type limit for each kind of file when its upload appears: recordings in phase 2, tries in phase 6, imports in phase 7 | 1, 2, 6, 7 |
| `firestore.indexes.json` | The composite indexes, added with each query that needs one (due corrections in phase 4, the tries of a sentence in phase 6) | 4 to 8 |
| `storage.cors.json` | Lets the app's domain read the bytes of a file in the bucket. Applied once to the bucket | 5 |
| `rules-tests/firestore.rules.test.ts`, `rules-tests/storage.rules.test.ts` | The rules tests | 1, 2, 6, 7 |

**`shared/`** (plain TypeScript, bundled into each side at build time)

| File | What it holds | Phase |
|---|---|---|
| `shared/records.ts` | The record types and their zod schemas. Settings in phase 1, Session, Session detail and Trace in phase 2, the others when their phase needs them | 1 to 7 |
| `shared/region.ts` | The region of the functions, read by both sides | 1 |
| `shared/prices.ts` | The dated price table and the cost of a trace | 2 |
| `shared/scenarios.ts` | The catalogue: 15 scenarios, each with its family | 3 |
| `shared/liveHint.ts` | The schema of the hint's output: a short fix, a rephrasing, or both | 3 |
| `shared/analysis.ts` | The schema of the analysis output | 4 |
| `shared/hardSounds.ts` | For each native language, the sounds its speakers often miss (for French: th, short i, h, r), which fill « Pour toi » when my own are missing | 6 |

**`functions/`**

| File | What it holds | Phase |
|---|---|---|
| `functions/package.json`, `functions/tsconfig.json` | Node.js 24. A bundler puts our code and `shared/` in one file; the dependencies stay outside it, so the server installs its own (ffmpeg's binary isn't the same on the Mac and on the server) | 1 |
| `functions/src/index.ts` | The exported functions | 1 |
| `functions/src/beforeSignIn.ts` | The allowlist, the Google provider, the verified email and the `allowed` claim | 1 |
| `functions/src/auth.ts` | Refuses a caller without the claim | 2 |
| `functions/src/prompts.ts` | The prompt loader: text and version | 2 |
| `functions/src/trace.ts` | Writes a trace with its cost | 2 |
| `functions/src/ai/gemini.ts`, `gemini.fake.ts` | The Gemini client (tokens, Flash, voice, transcription) and its stand-in | 2, 4, 5, 7 |
| `functions/src/ai/azureToken.ts`, `azureToken.fake.ts` | The Azure token endpoint and its stand-in | 2 |
| `functions/src/startConversation.ts`, `speechToken.ts` | Tokens and the interlocutor's instructions | 2 |
| `functions/src/liveHint.ts` | A more natural phrasing for one answer | 3 |
| `functions/src/analyzeSession.ts` | The session analysis and what it writes | 4 |
| `functions/src/synthesize.ts` | The American voice, cached | 5 |
| `functions/src/prepareShadowing.ts` | Today's six sentences | 6 |
| `functions/src/ffmpeg.ts`, `transcribeImport.ts`, `cutSentence.ts` | The audio track, the transcription, the cut passage | 7 |
| `functions/prompts/conversation.v1.md`, `conversation-nudges.v1.md` | The interlocutor (three difficulties, one scenario) and the in-conversation instructions | 2 |
| `functions/prompts/conversation.v2.md`, `live-hint.v1.md` | The 15 scenario briefs, of which only the chosen one goes into the instructions; the hint | 3 |
| `functions/prompts/session-analysis.v1.md` | The analysis and its rubric | 4 |
| `functions/prompts/voice-style.v1.md` | The voice | 5 |
| `functions/prompts/shadowing-sentences.v1.md` | The generated sentences | 6 |
| `functions/prompts/import-transcription.v1.md` | The transcription | 7 |
| `functions/.secret.local` | The two keys for `AI_MODE=real`. Git-ignored, written by the owner, never read by the agent | 2 |

**`app/`**

| File | What it holds | Phase |
|---|---|---|
| `app/package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `public/` | Vite, the PWA plugin, the manifest's icons | 1 |
| `app/src/main.tsx`, `App.tsx`, `firebase.ts`, `i18n.ts` | Entry, routes, Firebase with the emulators, i18next | 1 |
| `app/src/locales/fr.json`, `en.json` | Every visible string | 1 to 8 |
| `app/src/styles/tokens.css` | The brand tokens as CSS variables, taken from the brand skill and not from the mockups' CSS, whose font stacks start with fonts the brand doesn't name | 1 |
| `app/src/shell/` | The signed-in guard, the bottom bar, the sidebar, the new-version banner | 1 |
| `app/src/data/` | Reads and writes of Firestore and Storage, one file per kind of record | 1 to 8 |
| `app/src/screens/signin/`, `settings/` | Sign-in, refusal, Settings | 1 |
| `app/src/audio/microphone.ts`, `pcm-worklet.ts`, `levelMeter.ts`, `recorder.ts`, `playback.ts`, `wakeLock.ts`, `fakeInput.ts` | The microphone path and the interlocutor's playback, with the generated input for tests | 2 |
| `app/src/ai/conversation.ts`, `conversation.gemini.ts`, `conversation.fake.ts` | The conversation client, real and scripted | 2 |
| `app/src/ai/assessor.ts`, `assessor.azure.ts`, `assessor.fake.ts` | The pronunciation assessor, real and scripted | 2, 5, 6 |
| `app/src/ai/functions.ts`, `trace.ts` | The typed callable functions; the traces the browser writes | 2 |
| `app/src/domain/scores.ts` | The numbers kept from a conversation | 2 |
| `app/src/screens/speak/` | The bare conversation in phase 2, then the scenario choice and the designed conversation | 2, 3 |
| `app/src/domain/conversationClock.ts` | The timer's events and the end rules | 3 |
| `app/src/domain/phonemes.ts` | The sounds, each with its example word and its fixed tip in the translation files | 3 |
| `app/src/domain/wordDiff.ts` | The word-by-word comparison | 4 |
| `app/src/screens/review/` | The review and the flag form | 4 |
| `app/src/domain/scheduling.ts` | The map to `ts-fsrs`, the intervals shown, "mastered" | 5 |
| `app/src/screens/drills/` | A drill and the summary | 5 |
| `app/src/audio/player.ts`, `pitch.ts`, `wav.ts` | The passage player (speed, loop), the pitch curves, the WAV of a try | 6 |
| `app/src/domain/tips.ts` | The choice of the tip | 6 |
| `app/src/screens/shadowing/` | The sentence choice and the practice; the import in phase 7 | 6, 7 |
| `app/src/domain/importLimits.ts` | The 10-minute and 500 MB limits and their message | 7 |
| `app/src/domain/plan.ts`, `scenarioOfDay.ts`, `streak.ts`, `weeklyScores.ts`, `sounds.ts`, `greeting.ts` | The rules of Home and Progress | 8 |
| `app/src/screens/home/`, `progress/` | Home and Progress | 8 |

`app/src/shell/` and `app/src/data/` are two folders the spec's layout doesn't name.

**`e2e/`**

| File | What it holds | Phase |
|---|---|---|
| `e2e/playwright.config.ts` | Chromium at 1440 px and WebKit at 390 px, one test at a time. Starts its own emulators and the built app, and never reuses ones already running, which could be in real mode | 1 |
| `e2e/fixtures.ts` | The emulators' data cleared before each test, sign-in on the Auth emulator, seeded data, failure on any console error | 1 |
| `e2e/criterion-1-access.spec.ts`, `criterion-6-languages.spec.ts` | | 1 |
| `e2e/criterion-2-conversation.spec.ts`, `criterion-8-observability.spec.ts` | Started in phase 2 on the bare screen, completed in phases 3 and 4 | 2 to 4 |
| `e2e/criterion-3-review.spec.ts` | | 4 |
| `e2e/criterion-4-drills.spec.ts` | | 5 |
| `e2e/criterion-5-shadowing.spec.ts` | | 6, 7 |
| `e2e/criterion-9-today.spec.ts`, `criterion-7-screens.spec.ts` | | 8 |

## Order of work

Rules for every phase:

- It starts by checking again, in the current documentation, what the spec's last section lists for the libraries and services the phase uses.
- Pure rules and functions are written test first.
- It ends with `npm test` green, the check named below done by the owner, and `docs/STATUS.md` updated. The next phase doesn't start before that.
- The emulators forgive what the deployed app doesn't: a missing index, the bucket's CORS, the functions' region, the service worker, the production build. The check that ends a phase is therefore done on the deployed app.
- A deployment needs the owner's go each time. Nothing is committed unless the owner asks.
- The screens with no mockup (spec, Concerns group C) are designed in the phase that builds them, in the style of the mockups, and shown to the owner before the phase ends.

### Phase 1. Skeleton

1. The workspaces, strict TypeScript, `shared/`, Vitest on both sides, and `npm test` running one real test. The functions' build: a bundler, our code and `shared/` in, the dependencies out. The region as one constant in `shared/`, used by the functions and by the app.
2. `firebase.json` with the five emulators, the rules (own data, `allowed` claim) and their tests.
3. `beforeSignIn` with the `ALLOWED_EMAILS` parameter: it lets through a verified email of the allowlist signed in with Google, and refuses anything else. Its refusal carries the refused email, because the browser has no signed-in user to read it from. The sign-in screen with the redirect flow, its language switch, and the refusal naming the email.
4. The shell: the routes, the guard, the bottom bar under 900 px and the sidebar from 900 px, an empty placeholder for each screen, the brand tokens, the two translation files, the iPhone's safe areas in the installed app.
5. Settings: the four choices (interface language, session length, priority family, default difficulty) written to the `users/{uid}` document, the language mirrored in local storage, sign-out. Each choice saves by itself, with no Save button; the typed session length saves a short pause after the last keystroke when it is valid, with « Enregistré ✓ » next to the field, and shows a message under the field when it isn't. The target language (`en-US`) and the native language (`fr`) are written to the same document at the first sign-in.
6. Installable: the manifest, the icon, a service worker that caches the app's own files only and leaves Firebase's sign-in paths (`/__/auth/`) alone. When a new version is ready, a banner « Nouvelle version disponible » with a « Recharger » button; the app never reloads by itself.
7. `npm run dev` on the emulators with `AI_MODE=fake`. A stand-in can only be selected on the emulators, never in a deployed build. Playwright starting everything itself, on the production build, one test at a time, with the data cleared before each. The end-to-end tests of criteria 1 and 6. `docs/STATUS.md` names what the emulators need installed (Java).
8. First deployment, with the authentication domain set to the hosting domain, and its redirect address registered in the Google sign-in client by the owner.

Sign-in, the shell and Settings are built from their mockups with the brand tokens, but they aren't tuned against the screenshots here. That pass is in phase 8.

**Check:** on the Mac and on the iPhone, sign in, land on the empty Home, install on the home screen and sign in once more inside the installed app, be refused with another Google account, switch to English and find it still English after a restart. Criteria 1 and 6.

### Phase 2. The conversation, bare, on the real devices

No design: one plain screen at `/speak/live`, which phase 3 replaces. The modules behind it are the final ones.

1. The Session, Session detail and Trace records, the dated price table and the cost of a trace. The numbers kept from a conversation (`scores`): pronunciation, fluency, the score per sound, the response delays, the share of the time I spoke.
2. The prompt loader, the trace writer, `conversation.v1.md` (the three difficulties, one work scenario) and `conversation-nudges.v1.md` (wrap-up, soft wrap-up, help).
3. `startConversation` and `speechToken`, with their stand-ins. `startConversation` also returns the identifier of the trace it opens.
4. The microphone path: one stream, the worklet producing 16 kHz PCM, the fan-out to Gemini, Azure and the level meter, the recorder, the playback queue emptied on interruption, the wake lock. The conversion to 16 kHz filters the signal (the browser's own resampling, or a library) and never just drops samples, which would blur the consonants Azure scores. Muting sends silence to Gemini and Azure while the recording keeps running, so the transcript's times stay true. Leaving the screen, by any way, closes the microphone, both connections and the wake lock. The generated input for the tests.
5. The conversation client and the pronunciation assessor, each real and scripted. The traces the browser writes. The conversation's trace is updated with the usage after each turn, so a conversation that is cut off keeps its cost.
6. The bare screen: start, mute, end, a difficulty selector, a help button and a wrap-up button, the timer, the raw lines of both sides with Azure's scores, the response delay of each turn, the count of interruptions, and a log of the events (reconnection, token replaced, connection lost). One answer of mine is everything Azure returns between two turns of the interlocutor. At the end it saves the session, its detail and the recording, whose size and type the Storage rules limit. With no analysis yet, the session is saved as `analysisFailed`, so that phase 4's "run the analysis again" picks these real conversations up.
7. Two probes on the same screen, for the group B risks that sit outside the conversation. One plays a known sentence and records the owner speaking over it, then scores it against its text with prosody and lets the owner replay the recording, to hear whether the original leaked into it (echo in shadowing, B2). The other is a file input accepting audio and video together (the iOS picker, B6). Phase 3 removes both probes; the scoring against a text stays for phase 6.
8. An end-to-end test on the stand-ins: the bare conversation runs in Chromium and in WebKit with the generated input, ends, and leaves a session, a recording and traces.
9. `AI_MODE=real npm run dev` on the Mac first, then a deployment for the iPhone, which needs HTTPS for the microphone.
10. The gate, below.

**Gate:** the owner runs the checks of the table in [Risks](#risks) on the Mac, on the iPhone in Chrome and in the installed app, on the loudspeaker and with headphones. The result of each risk, and the cost of the first real conversations read from the traces, go in `docs/STATUS.md`. The owner then decides, risk by risk: the design stands, or a fallback is taken. A fallback is written into `docs/spec.md` before phase 3 starts. The gate costs a handful of real conversations, about 1 USD for each full-length one.

### Phase 3. Speak, complete

1. The catalogue of 15 scenarios with their translation keys, and `conversation.v2.md` with the 15 briefs. Only the chosen scenario's brief goes into the instructions. A situation I describe is limited to 300 characters.
2. The conversation clock and the end rules, as pure functions: the soft wrap-up at the planned length, the banner and the wrap-up at 9:00, the end at 10:00, nothing saved under one minute or when cut off.
3. The sounds table (`phonemes`), with the fixed tip of each sound in both translation files, which the laptop's side panel needs. The day record written when a conversation is saved.
4. The scenario choice: tabs on the phone, three columns on the laptop, a situation described in one sentence, the difficulty.
5. The conversation screen, dark, in both layouts: the bubbles, the marked words with their sound and score, the score of each answer, the side panel on the laptop, the space bar.
6. `liveHint` with its prompt, its output schema and its stand-in: a short fix shown as a chip, a rephrasing shown as the « Plus naturel » card, or both for the same answer, as in the laptop mockup. A hint that fails, or that arrives after the next answer or after the end, is dropped without an error.
7. The help in French: Azure's results ignored until the answer, the labels « Aide · en français » and « Hors rôle ». Help mode ends with the interlocutor's answer, or when I press the button again, so Azure never stays ignored.
8. The states with no mockup: microphone refused, conversation cut off, conversation too short.

**Check:** on both devices, a real conversation in each family and one described in a sentence; the three difficulties sound different; the help answers in French and the scene picks up; the banner at 9:00 and the end at 10:00. Criterion 2 and the first half of criterion 3.

### Phase 4. Analysis and review

1. The schema of the analysis output and `session-analysis.v1.md`. For each missing word the analysis returns the word, its meaning, whether I asked for it, and what a drill needs (decision A16): a short English sentence using it, ideally the one I was trying to say, that sentence in my native language, and a one-line explanation in both languages.
2. `analyzeSession`: scores, new corrections due at once, repeats counted and made due today, missing words as vocabulary corrections, tips and explanations in both languages, the raw answer kept. Everything is written at once, the identifiers of the new corrections derive from the session, and a repeat adds the session to the correction's list, so calling again changes nothing. "Today" is the device's day, sent by the app, never the server's.
3. The review in both layouts: the top line, the four scores with their change from the previous conversation on the laptop, the corrections with the changed part highlighted, the missed sounds, the missing words, how many went into the bank, « Arrêter là » and « Suite » only right after a conversation. A missing word shows as the word and its meaning; tapping it opens the same small card as a mistake, with its sentence, its explanation and « Signaler ». That card has no mockup.
4. After a conversation the review opens at once, while the recording uploads and the analysis runs at the same time. The review while the analysis runs, and when it failed, with the button to run it again.
5. Flagging, for a mistake or a missing word: the bottom sheet on the phone, inline on the laptop, the flag record, the correction out of the bank.
6. `docs/STATUS.md` says how to find the traces of a conversation in the Firebase console.

**Check:** after a real conversation, the review matches what was said, each correction is in the bank, the conversations of phase 2 can be analysed, and the traces are found in the console. Criteria 3 and 8.

### Phase 5. Drills

1. The scheduling rules on `ts-fsrs`: three ratings, no short learning steps, the interval shown on each button, "mastered" at 21 days. A correction is due on a calendar day of the device, not at an hour: rated « À revoir » at 22:00, it is due the next morning.
2. `synthesize` with `voice-style.v1.md` and its cache. The browser reads the audio from Storage, which a deployed app can only do once the bucket's CORS is set: `storage.cors.json`, applied once, with the owner's go.
3. The drill: the queue with the longest overdue first, the French sentence, what the app heard with the differing words marked, the natural version and its audio, say it again, rate, skip (Enter on the laptop), close. A spoken answer starts with a press of the microphone (or the space bar) and ends with a second press, or by itself after 30 seconds (decision A17). A `drillCheck` trace for each answer heard.
4. The drill attempts, the day record updated at each rating, so that stopping mid-queue keeps what's done, and the summary.
5. The state with nothing due.

**Check:** on both devices, the corrections of a real conversation come up as drills, the voice plays, and a rating changes when the sentence comes back. Criterion 4.

### Phase 6. Shadowing, generated sentences

1. `prepareShadowing` with `shadowing-sentences.v1.md`: two sentences for the two weakest sounds, two from the bank, two from recent scenarios, once a day. The day comes from the device, and the sentences' identifiers derive from it, so two calls at once still give six sentences.
2. The missing slots (decision A18), so that there are always six sentences. A sound slot takes the next sound of `hardSounds` for my native language; a bank or scenario slot takes a useful phrase from a scenario of the priority family. The sentence records that it fills a slot.
3. The sentence choice, « Pour toi », with a true label on each sentence (« Son difficile pour les francophones » on a filled sound slot), and its state while today's sentences are prepared.
4. The player: play, 0.75 with the pitch preserved, loop. The loop is for listening only (decision A19).
5. A try: the original played once at the chosen speed, even with the loop on, and recorded over; it stops by itself at the end of the sentence. The scoring against the text with prosody, the three scores, the words coloured by their score.
6. The two intonation curves with `pitchy`, each in semitones around its own median. The choice of the tip.
7. The try saved with its WAV (size and type limited in the Storage rules), its `pronunciationScoring` trace and the day record. The history of tries on the laptop, the R key.

**Check:** on both devices, on the loudspeaker and with headphones, shadow a sentence for a weak sound and a sentence from the bank, at both speeds and in a loop. First part of criterion 5.

### Phase 7. Shadowing, my files

1. The limits (10 minutes, 500 MB) checked in the browser, with the message naming the file, its length and the limit. A file whose length the browser can't read is refused too, with its own message. The size and type limits in the Storage rules.
2. The resumable upload, and the states while a file uploads and is transcribed. The screen follows the import's status, and doesn't wait for the call to return.
3. `transcribeImport`: a small mono audio track with ffmpeg, the transcription with word times, the sentences. A stretch with no punctuation is split at a pause, so every passage stays short enough to shadow.
4. « Mes fichiers »: the list of imports and its state with no file yet, the sentences of a file, the choice of one.
5. `cutSentence`: the passage's audio, the silent clip of a video, the shadowing sentence. The picture beside the sentence on the laptop.

**Check:** import an audio file and a video from the iPhone and from the Mac, practise a passage of each, and see a file longer than 10 minutes refused. Criterion 5.

### Phase 8. Home and Progress

1. The rules, test first: the plan of the day, the scenario of the day, the streak, the weekly scores, the sounds, the greeting by time of day. The scenario of the day counts days continuously, not by the day of the month, so the alternation holds from the 31st to the 1st.
2. Home in both layouts, with the session-length menu and the first day with no data.
3. The chain: start, the conversation with its soft wrap-up at the planned length, the review, the due drills, the shadowing; skipping a step, stopping, the steps shown as done. A step with nothing to do is skipped: with no drill due, « Suite » goes to the shadowing. « Du jour » on the scenario choice.
4. Progress in both layouts: the chart, the numbers, the past conversations, the sounds, the error bank with its two tabs and its full list, where a missing word shows as the word and its meaning, the first day with no data.
5. The pass on every screen against the mockups, at 390 and 1440 px, sign-in, the shell and Settings included.

**Check:** on both devices, a whole session from the start button, skipping one step; the plan changes with the session length; the screens beside their mockups. Criteria 7 and 9.

### Phase 9. End to end on the iPhone and the Mac

1. The owner uses the deployed app on both devices: a real conversation, its review, a few drills, shadowing with both kinds of sentences, Progress, with the browser console open.
2. What that turns up is fixed, each fix with its test.
3. The cost of these sessions is read from the traces and set against the spec's estimate. The choice among the budget levers (decision A1) waits for a week of real use.
4. The owner decides whether the data left by phases 2 to 8 is cleared before the first real day, since it counts in the streak, the scores and the sounds.

**Check:** criterion 10.

## Risks

### Group B, proven at the phase 2 gate

| Risk (spec, Concerns B) | What phase 2 checks, on the Mac and the iPhone | The design stands if | Otherwise |
|---|---|---|---|
| 1. One microphone, three consumers, on iOS | A 10-minute conversation in Chrome and in the installed app | Gemini hears and answers, and stops at once when I interrupt; Azure returns a result for every one of my answers; muting and unmuting breaks neither the turns nor the timing; the recording plays back whole | Score each answer after the fact through Azure's REST endpoint, as the spec says |
| 2. Echo | The same conversation on the loudspeaker, then with headphones; the shadowing probe both ways | On the loudspeaker, no interruption while I'm silent, and no Azure result for a voice that isn't mine | Recommend headphones on the two speaking screens; or stop feeding Azure while the interlocutor speaks, which is also a budget lever |
| 3. Ten minutes is Gemini's connection lifetime | A conversation taken to 10:00, with the event log open; then one left open past the token's expiry | One reconnection at most, nothing heard, the interlocutor still knows the start of the scene; once the token has expired, the server closes the connection | The owner's choice: a second token for the resumption, or a cap under the connection lifetime, which changes the intent. If expiry doesn't close an open connection, the server-side cap of CON-4 is Gemini's own 15-minute limit, to accept or not |
| 4. Steering the interlocutor by text | The wrap-up and the help buttons, several times, on each difficulty | The interlocutor isn't cut mid-sentence, it closes the scene within the minute, the help is short, in French, with the English phrase, and the scene picks up; my question in French is transcribed as French; the out-of-role answer can be told apart from the return to the scene, which the mockup shows as two bubbles | Hold the instruction until its turn ends; reword the prompts as a new version |
| 5. Scores on free speech | Azure's words set against Gemini's transcription and the recording, in a quiet room and with noise; the response delays and the share of the time I spoke, in the same two rooms | The marked words are the ones I really mispronounced, the two texts differ little, and the delays and the share stay believable with noise | Score each answer against Gemini's text instead of free speech, so the bubbles and the scores share the same words; take my speaking times from Azure's word times instead of the level meter |
| 6. iOS home-screen app | Cold starts, locking the phone mid-conversation, the file probe, the sign-in of phase 1 | The microphone prompt is the only annoyance, a locked phone ends the conversation with its message and saves nothing, audio and video files both show in the picker | A note in `docs/STATUS.md` for what can't be fixed; another file-input setting for the picker |
| 7. Preview and prices | The documentation read again before the phase; the cost of the first conversations in the traces | Short-lived tokens work as documented, and a conversation costs about what the spec estimates (0.5 USD for 7 minutes, 1 USD for 10) | The budget levers of decision A1, brought forward |
| 8. What the tests can't see | Nothing to prove; it's a limit | | Every phase ends with a check by hand on both devices, and phase 9 is entirely by hand |

Risks 4 and 5 are judged by ear and by eye; the owner decides.

On risk 3, the Gemini documentation read on 2026-12-01 says that a reconnection with a resumption handle works with the same token, even one limited to a single use, as long as the token hasn't expired. It doesn't say what expiry does to a connection that is already open.

### Other risks

- **The gate changes the design.** A fallback taken at the gate means rework in `app/src/audio/` and `app/src/ai/`. That is why nothing else is built before it.
- **The budget (decision A1).** Estimated at 22 to 24 USD a month against a ceiling of 18 to 20. Cost is traced from the first real conversation in phase 2 and read again in phase 9. The app never blocks.
- **The documentation moves.** Short-lived tokens are in preview, and the model names and library versions in the spec are those of 2026-11-30. Each phase checks again before writing the code. The price table is dated, so the doubling of 2027-01-01 is one more row.
- **Large imports in a Cloud Function.** ffmpeg on a 500 MB video needs memory, time and temporary space, and a function's temporary files count against its memory. A transcription can also outlast the time a browser waits for a call by default, and iOS suspends a waiting call when the app leaves the screen. To settle at the start of phase 7, from the documentation and with a real 10-minute iPhone video, before the import screen is built: the memory and the time given to the two functions, whether a passage can be cut without fetching the whole file, and whether the transcription is started by the upload itself rather than called by the app, which would change the spec.
- **What the emulators forgive.** A missing index, the bucket's CORS, a region that differs between the app and the functions, the service worker catching the sign-in redirect, a worklet that only loads in development: all work locally and fail once deployed. The tests run on the production build, and each phase is checked on the deployed app.
- **Moving the clock in the tests.** Three tests move the browser's clock, by thirty seconds, by ten minutes and by several days, under a live connection to the emulators, which may make the Firebase SDK log errors. Tried with the first of them, in phase 2. For the days, setting the date when the page loads is preferred to moving it. The way out, if needed: the app reads the time from one place, which the tests set.
- **Sign-in in the tests.** The tests go through the Auth emulator's stand-in for Google with the redirect flow and the blocking function, in both engines. Proven in phase 1, with the first end-to-end test.
- **The generated audio input in WebKit.** The tests depend on our own generated signal reaching the worklet in Playwright's WebKit. Proven in phase 2, step 8.
- **The quality of the analysis.** Corrections may be wrong or miss mistakes. The MVP has no evaluation suite; the flags, the raw analyses and the prompt versions are what a later one will use.
- **Screens with no mockup.** About ten states (spec, Concerns C). Each is designed in its phase and shown to the owner, which may cost a round trip.

The four points the spec left open (the output for a missing word, the end of a spoken answer in a drill, « Pour toi » short of material, the loop during a recorded try) were decided by the owner on 2026-12-01. They are decisions A16 to A19 of the spec, and the phases above follow them.

## Proof

`npm test` runs the unit tests, the rules tests and the end-to-end tests, starts what it needs itself, and never calls a real model. The number in brackets is the phase that writes the test.

### Unit tests (Vitest)

**Shared**

- `prices` (2): the cost of a trace from its tokens per kind or its seconds of audio; Azure's extra price when prosody is on; the price in force at the trace's date, before and after 2027-01-01.
- `records`, `analysis` (2, 4): a valid record passes; a missing or wrong field is refused.
- `scenarios` (3): 15 scenarios, 7 everyday, 4 social, 4 work, each with a unique identifier.

**Rules of the app**

- `scores` (2): pronunciation is the mean of my words; fluency is weighted by the length of each answer; a sound's score is the mean of its occurrences; the response delay; the share of the time I spoke, where the interlocutor's time counts only what was really played before an interruption; 64 needs work, 65 goes well.
- `conversationClock` (3): the soft wrap-up at the planned length when it's under the cap, none when the plan is 10 minutes; the banner and the wrap-up at 9:00; the end at 10:00; under one minute not saved; a cut-off not saved.
- `phonemes` (3): every sound has an example word and a tip in both languages.
- `wordDiff` (4): the differing words are marked; identical sentences mark nothing; capitals, punctuation and the shape of an apostrophe are ignored; the changed part of a correction is highlighted.
- `scheduling` (5): « À revoir » comes back tomorrow, and given at 22:00 it is due the next morning; no interval under one day; « Bien » and « Facile » give growing intervals; each button shows its interval; a correction never rated gets a new card; mastered at 21 days, not at 20.
- `tips` (6): flat words first; otherwise the weakest sound; otherwise an encouragement.
- `pitch` (6): a curve is trimmed to its voiced part, expressed in semitones around its own median and stretched to a common width, so a slower or lower voice gives the same shape; one wrong octave in the detection doesn't move the curve.
- `wav` (6): the header and the samples of a known signal.
- `importLimits` (7): 10 minutes passes, longer is refused; 500 MB passes, heavier is refused; a length that can't be read is refused; the message names the file, its length and the limit.
- `plan` (8): 10, 15, 20 and 30 minutes give a conversation of 5, 7, 9 and 10 minutes; never more than 10; a typed length is accepted from 5 to 60; drills at 40 seconds each fill at most half of what remains; shadowing takes the rest.
- `scenarioOfDay` (8): the priority family on even days, the two others in turn on odd days; the scenario played longest ago, never-played ones first in catalogue order; today's conversations ignored, so the answer is the same all day; the alternation holds from the 31st of a month to the 1st of the next.
- `greeting` (8): morning, afternoon and evening, with the first name.
- `streak` (8): consecutive days ending today or yesterday; a missed day breaks it; the record is the longest run.
- `weeklyScores` (8): the mean of the last 7 days against the 7 before; no change shown without a previous week.
- `sounds` (8): the last 14 days of conversations only; a sound said fewer than 5 times is left out; improved from 5 points up; the lowest ones are to work on.

**Functions, against their stand-ins**

- `prompts` (2): returns the text and its version; an unknown prompt fails.
- `auth` (2): every callable function refuses a caller without the `allowed` claim.
- The stand-ins (2): outside the emulators, `AI_MODE=fake` selects nothing; the real clients are used.
- The languages (2 to 6): every function that calls a model or a voice takes the target language, its accent and the native language from the settings.
- `beforeSignIn` (1): a verified email on the allowlist, signed in with Google, gets the claim; any other email is refused, and the refusal carries that email; another provider is refused, and so is an unverified email; the allowlist comes from the parameter.
- `startConversation` (2): the instructions carry the difficulty and the brief of the chosen scenario, and of no other; a described situation over 300 characters is refused; the silence tolerance follows the difficulty; the token expires two minutes after the cap; the in-conversation instructions are returned; a trace is opened with the prompt version, and its identifier is returned.
- `speechToken` (2): returns a token; leaves no key in the answer.
- `liveHint` (3): a short fix, a rephrasing or both for an awkward answer, nothing for a good one; a trace.
- `analyzeSession` (4): scores and status `ready`; a new mistake becomes a correction due at once; a repeated one raises its count and is due on the day the app sent, with no duplicate; a missing word becomes a vocabulary correction with its meaning, its English sentence, that sentence in my native language and its explanation, marked when I asked for it; explanations and tips in both languages; the raw answer kept; an invalid answer from the model gives `analysisFailed`; a second call adds nothing.
- `synthesize` (5): the same sentence and voice call the model once; a trace.
- `prepareShadowing` (6): six sentences, two per source, the weakest sound first; with one sound and one correction only, each missing slot is filled by its kind; with nothing to draw from, still six, two for sounds from `hardSounds` and four phrases from a scenario of the priority family, each recorded as filling a slot; a second call for the same day, even at the same time, leaves six sentences; the day is the one the app sent; a trace.
- `transcribeImport` (7): the statuses in order; sentences with their start and end; a long stretch with no punctuation is split at a pause; a failure gives `failed`; a trace.
- `cutSentence` (7): the cut falls on word boundaries; the sentence is created with its source; a video gives a silent clip.

### Rules tests (emulators)

- Firestore (1): I read and write under my own `users/{uid}`; another user's data is refused; a signed-in user without the claim is refused; a visitor is refused.
- Storage (1, 2, 6, 7): the same four cases; for recordings, tries and imports, a file over its size limit is refused, and so is a file that is neither audio nor video.

### End-to-end tests (Playwright)

On the emulators and the stand-ins, in Chromium at 1440 px and in WebKit at 390 px. Every test fails on an error in the browser console. One file per success criterion:

1. **Access** (1): the allowed account signs in and lands on Home; another account gets the refusal naming its email; the manifest and the service worker are served; with a new version published, the banner shows, the app doesn't reload by itself, and « Recharger » loads the new version; the bottom bar shows at 390 px and the sidebar at 1440 px.
2. **Conversation** (2, 3): a conversation in each family and one described in a sentence; both sides appear in the transcript; the chosen difficulty is the one saved; the help shows « Aide · en français » and « Hors rôle », then the scene goes on; with the clock moved forward, the banner at 9:00 and the end at 10:00 opening the review; a conversation ended before one minute, and one cut off, show their message and save nothing; leaving the screen in the middle of a conversation releases the microphone.
3. **Review** (4): a mispronounced word is underlined with its sound and score, and an awkward answer gets its phrasing; the review shows the four scores, the corrections, the missed sounds and the missing words, one marked « demandé »; tapping a missing word opens its card, with « Signaler »; the count added matches; the corrections are in the bank.
4. **Drills** (5): the French sentence of a correction, and of a missing word; a first press starts the answer and a second one ends it; with the clock moved forward, an answer left running stops at 30 seconds; what was heard with the differing words marked; the natural version, and its audio plays; each button shows its interval; « À revoir » makes it due tomorrow and « Bien » later; a skipped sentence stays due; the summary counts match; each answer heard leaves a `drillCheck` trace.
5. **Shadowing** (6, 7): with no data yet, « Pour toi » still shows six sentences, each with its label; a sentence for a weak sound and one from the bank; after a try, the three scores, both curves and a score per word; 0.75 and the loop while listening; with the loop on, a recorded try plays the original once and stops by itself; a short file is imported, transcribed, a sentence is picked and practised; an 11-minute WAV, generated for the test because both engines can read its length, is refused with its message; the try is kept and leaves its `pronunciationScoring` trace.
6. **Languages** (1, completed in 8): switching to English in Settings changes every screen, walked one by one; it holds after a reload; the explanations of a past review are in English; a drill's prompt sentence stays in French; the greeting on Home is in English in both languages; the sign-in screen has its own switch. Settings, in the same file: the choices are kept; a typed session length is saved after a pause and shows « Enregistré ✓ »; an invalid one shows its message and isn't saved, and neither is a value on the way to it.
7. **Screens** (8): every screen, with seeded data, captured at 390 and 1440 px, to compare with the mockups by eye.
8. **Watching the AI** (2, 4): after a conversation, a trace for each call (`conversation`, `pronunciationScoring`, `liveHint`, `sessionAnalysis`) with its prompt version, latency, usage, cost and the conversation's identifier; the session holds the response delays and the interruptions; the recording is in Storage; a conversation that is cut off still leaves its trace, with the usage up to the cut; a flagged correction leaves the bank and the drills, and its flag holds the comment, the correction as it was and its links.
9. **Today's session** (8): the start button chains the conversation, the review, the drills and the shadowing; a step can be skipped; with no drill due, « Suite » goes to the shadowing; stopping keeps what's done, shown on Home; going from 15 to 30 minutes changes the plan at once; over several days set on the clock, the scenario changes and a work scenario comes back every other day; one activity is enough for the streak.

### By hand, on the iPhone and the Mac

The tests run on stand-ins and can't prove the real services or Chrome on iOS. Three things are proven by hand:

- the check at the end of each phase;
- the phase 2 gate, risk by risk, with its results in `docs/STATUS.md`;
- criterion 10 in phase 9, with the browser console open.
