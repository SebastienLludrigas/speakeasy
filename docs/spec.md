# Spec: the Speakeasy MVP

Requirements and design for the MVP described in `docs/intent.md`, on the stack in `docs/TECH_STACK.md`, with the look of `docs/mockups/` and the brand skill. Written on 2026-11-30, updated on 2026-12-01 after the review of the plan and on 2026-12-02 with three decisions taken while building phase 1. What is built so far is in `docs/STATUS.md`.

Two words used throughout: a **conversation** is one voice exchange in Speak (the intent's "Session" record). **Today's session** is the daily chain on Home: a conversation, its review, the drills that are due, the shadowing.

## Concerns

Three groups: the decisions taken with you, risks to prove on the real devices before building screens, and gaps between the intent and the mockups.

### A. Decisions taken from 2026-11-30 to 2026-12-02

Each point below was left open by the intent or the mockups. For items 1 to 14 I proposed a default, and you accepted them all on 2026-11-30. Items 16 to 19 are your answers of 2026-12-01 to four questions the plan had left open. Items 20 to 22 are your decisions of 2026-12-02 on three points the building of phase 1 had left open. The rest of the spec is written accordingly. One thing stays open: the budget (item 1), to look at again after a week of real use. Item 15 is not a decision but the setup only you could do, done on 2026-11-30.

1. **The budget probably doesn't hold as specified.** From the public prices, I estimate 22 to 24 USD a month for 15 minutes a day, against a ceiling of about 18 to 20 (the credits plus 10 USD). The intent's own estimate was 15 to 17. The difference is the conversation: Gemini Live bills the whole accumulated context again at every turn, so a 7-minute conversation costs about 0.5 USD and a full 10-minute one about 1 USD. These are estimates, not measurements (see [Cost](#cost)). The levers, each with a price: shorter conversations (5 minutes is about 8.5 USD a month instead of 16); compressing the conversation's context (the interlocutor forgets the start of the scene); Azure's free tier (5 hours a month, then it stops, which breaks "the app never blocks me"); not sending audio to Azure while the interlocutor speaks. *Decision:* build as the intent says, trace cost from the first real conversation, and choose among the levers after a week of real use rather than two, from the measured cost.
2. **Turn-taking and the microphone button.** The intent says the AI answers when I stop talking and I can interrupt it, which is automatic detection. The mockups label the microphone "appuyer pour terminer ta réponse" and "espace pour parler", which is manual. Gemini Live does one or the other, not both. Automatic detection will sometimes cut in while I search for a word. *Decision:* automatic detection, with a silence tolerance that depends on the difficulty (most patient on easy); the microphone button and the space bar mute and unmute me.
3. **A conversation shorter than 10 minutes inside today's session.** With a 15-minute session the plan shows a conversation of about 7 minutes, but the intent says durations are estimates, not timers. *Decision:* at the estimated length the interlocutor gets a discreet instruction to bring the scene to a natural close; no banner, no stop. The warning and the automatic end only exist at the 10-minute cap.
4. **The words I was missing go in the error bank.** The intent lists them apart from the mistakes; the mockups show "trade-off" in the error bank and in the drills. *Decision:* each missing word becomes a vocabulary correction, and "N ajoutées à ta banque" counts mistakes and words together.
5. **Rhythm and intonation scores.** Azure gives accuracy, fluency (pauses) and one prosody score (stress, intonation, speed and rhythm together). It has no separate rhythm score and no intonation score. *Decision:* « Rythme » shows Azure's fluency score, « Intonation » shows Azure's prosody score. The intonation curves are drawn by the app and are visual only.
6. **Explanations after a language switch.** The intent says explanations and tips follow the interface language, and criterion 6 says switching changes every screen. A text generated in French stays French. *Decision:* the analysis writes every explanation and tip in both languages, so past reviews switch too.
7. **`npm run dev` at no real cost.** That means Gemini and Azure are replaced by stand-ins locally, as in the tests. Trying the real services locally then needs a second mode. *Decision:* `npm run dev` uses the stand-ins; `AI_MODE=real npm run dev` uses the real services with the keys in `functions/.secret.local`.
8. **Where I "find the traces" (criterion 8).** The dashboard is out of the MVP. *Decision:* in the Firebase console (or the emulator's), filtered by conversation; `docs/STATUS.md` will say how. No screen in the app.
9. **Live phrasing hints need one more model call per answer.** The « Plus naturel » card during the conversation can't come from Azure, and asking the interlocutor itself to coach would spoil the role-play. *Decision:* a small Cloud Function asks a Flash model after each of my answers. It's a feature the intent's trace list doesn't name (`liveHint`), about 0.5 USD a month.
10. **Repeated mistakes.** The drill mockup says « erreur vue 2 fois ». *Decision:* the analysis is given my open corrections and says when a new mistake repeats one; a repeat raises its count and makes it due today instead of adding a duplicate.
11. **Imported files: size and picture.** Ten minutes of iPhone camera video can weigh 600 MB or more. The laptop mockup shows the excerpt's video; the phone mockup doesn't. *Decision:* files over 500 MB are refused with a clear message, like files over 10 minutes; the picture is shown on the laptop only.
12. **When a correction is "mastered".** *Decision:* when its next review is 21 days away or more.
13. **Scenario list.** The intent names 15 scenarios (7 everyday, 4 social, 4 work); the mockups show 4 per family. *Decision:* the 15 of the intent; the everyday column is longer.
14. **Smaller choices, easy to change:** a typed session length goes from 5 to 60 minutes; the phone layout applies under 900 px; « Pour toi » offers six sentences a day; a score under 65 counts as "needs work" (Fig), 65 or more as "going well" (Blue); the sounds on Home and Progress are computed from conversations only, not from shadowing tries.
15. **The setup only you could do, done on 2026-11-30:** the Firebase project is on the Blaze (pay-as-you-go) plan, which Cloud Functions need, with Authentication upgraded to Identity Platform, which refusing other accounts at sign-in needs; a paid Gemini API key exists, on the billing account that receives the AI Pro credits; an Azure Speech resource exists on the S0 (standard) tier; the budget alerts are set.
16. **What a missing word needs to become a drill.** Decision 4 makes each missing word a correction, and a drill needs a sentence. *Decision:* for each missing word the analysis also returns a short English sentence using it (ideally the one I was trying to say), that sentence in my native language for the drill, and a one-line explanation. The review and the error bank keep the short display, the word and its meaning. Tapping a missing word in the review opens the same small card as a mistake, with « Signaler ».
17. **How a spoken answer ends in a drill.** *Decision:* the answer starts with a press of the microphone (or the space bar) and ends with a second press, with a safety stop after 30 seconds.
18. **« Pour toi » when a source lacks material.** On the first days there may be fewer than two sounds with a score, fewer than two corrections, or no recent scenario. *Decision:* each missing slot is filled with a sentence of the same kind: for a sound, one that French speakers often miss (th, short i, h, r); for the error bank or a scenario, a useful phrase from a scenario of the priority family. Each sentence keeps a true label, like « Son difficile pour les francophones ». There are always six sentences.
19. **The loop and a recorded try.** *Decision:* the loop is for listening only. A recorded try plays the original once, stops by itself at the end of the sentence, and shows its own scores.
20. **A new version after a deployment.** The installed app keeps running the version it started with, and a reload in the middle of a conversation would lose it. *Decision:* when a new version is ready, the app shows a banner, « Nouvelle version disponible », with a « Recharger » button. It never reloads by itself, so a session in progress is never interrupted.
21. **What sign-in checks besides the email.** *Decision:* `beforeSignIn` lets a sign-in through only when the email is on the allowlist, the sign-in provider is `google.com` and the email is verified. Anything else is refused.
22. **Saving the typed session length.** Saved at each keystroke, typing 100 stored 10 on the way. *Decision:* the typed length saves by itself, a short pause after the last keystroke, and only when the value is valid. A discreet « Enregistré ✓ » appears next to the field once it is saved; an invalid value shows a message under the field and isn't saved. There is no Save button anywhere in Settings.

### B. Risks to prove first, on the iPhone and the Mac

These decide whether the design stands. Build increment 2 exists to answer them before any screen is polished.

1. **One microphone, three consumers, on iOS.** The same stream goes to Gemini, to Azure and to a recorder. Microsoft documents its browser SDK without naming Safari or iOS, and two open issues report lost sentences on iOS. The design feeds Azure through a push stream from our own audio graph, which avoids the SDK's microphone code. Fallback if the SDK still fails on the iPhone: score each of my answers after the fact through Azure's REST endpoint (30 seconds per request at most).
2. **Echo.** On a loudspeaker, the interlocutor's voice (or the shadowing original) re-enters the microphone: false interruptions, and Azure scoring a voice that isn't mine. Echo cancellation is best effort. Headphones may have to be recommended, especially for shadowing, where I speak over the original by design.
3. **Ten minutes is exactly Gemini's connection lifetime** ("around 10 minutes", then the server asks the client to reconnect). The design resumes the session once, invisibly. Whether the short-lived token allows that resumption with the lifetimes chosen here is to verify.
4. **Steering the interlocutor by text** (the wrap-up at minute 9, the help in French) without cutting it off mid-sentence, and getting a short answer in French followed by a clean return to the scene. Possible according to the docs, by instruction only; quality to hear.
5. **Scores on free speech.** Azure's unscripted assessment uses a different recogniser from its normal one, and Microsoft says noise lowers reliability. The words in my bubbles (Azure's) may differ from what Gemini understood.
6. **iOS home-screen app.** An open WebKit bug makes it ask for the microphone at each cold start. Capture stops when the app goes to the background (consistent with "a locked phone ends the conversation"). Another open bug hides audio files behind `accept="audio/*"` in the file picker. The installed app has its own storage, so I sign in once more inside it.
7. **Preview and prices.** Gemini's short-lived tokens are still in preview. The Flash and text-to-speech prices double on 2027-01-01.
8. **What the tests can't see.** Playwright's WebKit has no fake microphone and isn't Chrome on iOS. The end-to-end tests run on stand-ins through a fake audio input; only criterion 10, by hand on the iPhone, proves the real thing.

### C. Gaps between the intent and the mockups

Screens and states with no mockup, to design in the same style during Build: the review while the analysis runs, and when it fails; the card a missing word opens in the review; the first day with no data (Home, Progress, Drills with nothing due, Shadowing while today's sentences are prepared, « Mes fichiers » with no file yet); microphone refused; conversation cut off or too short; the session-length menu open on Home; Home once steps are done; the full error bank behind « Voir les 17 »; an import being uploaded and transcribed.

Mockup details the data can't back, or that I read a certain way:

- « accent tonique » in the sounds list (Home, laptop): Azure has no word-stress score. Left out.
- « Temps parlé » (Home, Progress): the total length of my conversations plus my recorded tries in drills and shadowing.
- « Tes essais 62 → 68 → 73 (score global) »: the mean of the three scores of each try.
- The greeting ("Good evening, Sebastien") stays in English in both interface languages, as in the mockups.
- Review buttons « Arrêter là » and « Suite » appear right after a conversation, not when a review is opened from Progress.

## Chosen mockup

The look of the app is already chosen: the mockups in `docs/mockups/`, one HTML file and one screenshot per screen, listed in `docs/mockups/README.md`. The owner picked this design after comparing three, and the mockups were updated after the Plan interview.

The owner's reasons:

- it's clear;
- the UX feels right;
- the owner likes its visual identity.

Build follows these mockups and the brand skill. Where the mockups and the intent differ, and for the screens that have no mockup, see group C of the Concerns.

## Requirements

Each requirement has an identifier used in the [traceability table](#traceability).

### Access

- **ACC-1** Sign-in is with Google only. The email must be on the allowlist and verified, and the sign-in provider must be Google; anything else is refused, with the message of the `signin-refused` mockup naming that email. The allowlist is configuration, not code.
- **ACC-2** Once signed in I land on Home. I sign out from Settings.
- **ACC-3** The app installs on the iPhone's home screen from Chrome and opens in Chrome on the Mac. Below 900 px wide it uses the phone layout, from 900 px the laptop layout. When a new version has been deployed, a banner offers to reload; the app never reloads by itself.
- **ACC-4** Everything I create is kept and is the same on both devices: conversations and their recordings, error bank, drill and shadowing attempts, shadowing sentences, imported files, settings.

### Home

- **HOME-1** Home shows the date, the greeting, my streak, today's session (its length, three steps with estimated durations, the start button), this week's pronunciation and fluency with their change from last week, and the sounds I most need to work on. The laptop adds this week's practice time and the next entries of the error bank; the phone adds the count of mastered corrections.
- **HOME-2** The scenario of the day is proposed at my default difficulty. It rotates through the three families, returns to my priority family every other day, and prefers the scenario I played longest ago. It is the same on both devices and doesn't change during the day.
- **HOME-3** I choose the session length from 10, 15, 20 or 30 minutes, or type a length from 5 to 60 minutes. It is remembered. Changing it changes the plan at once: the conversation takes at most 10 minutes, the rest goes to drills and shadowing.
- **HOME-4** « Commencer la séance » starts the conversation with the scenario of the day, then chains its review, the due drills and the shadowing. « Changer » opens the scenario choice with the scenario of the day preselected. I can start from any step, skip a step, or stop; what is done stays done.
- **HOME-5** A day counts towards the streak as soon as I finish one activity: a saved conversation, one rated drill, or one shadowing try.

### Speak

- **SPK-1** I pick a scenario among three families (tabs on the phone, three columns on the laptop), or describe a situation in one sentence, and a difficulty (my default preselected).
- **SPK-2** The catalogue holds the 15 scenarios named in the intent.
- **SPK-3** The conversation is by voice, in real time, in American English. The interlocutor starts answering quickly after I stop, and stops when I interrupt.
- **SPK-4** The three difficulties sound clearly different: easy is slow, with short sentences and common words, patient, rephrasing when I'm stuck; natural is at native speed with everyday idioms; demanding is fast, with idioms, things left unsaid and the job's jargon, and it follows up and pushes back.
- **SPK-5** The transcript shows both sides as we speak. In my answers, mispronounced words are underlined and listed with the sound that went wrong and its score; each answer shows its pronunciation score; an awkward answer gets a short fix, a more natural phrasing, or both.
- **SPK-6** On the laptop a side panel shows my pronunciation and fluency so far, the latest natural phrasing, and the latest word to retry with the score of each of its sounds and a tip.
- **SPK-7** The help button lets me ask in French. The interlocutor steps out of its role, answers briefly in French with the English phrase, then picks the scene up again. The transcript marks my question « Aide · en français » and the answer « Hors rôle ».
- **SPK-8** A timer runs from the start. At 9:00 a banner warns me, the timer turns clay and the interlocutor wraps up. At 10:00 the conversation ends by itself and opens its review.
- **SPK-9** The end button ends the conversation and opens its review. A conversation ended before one minute, or cut off (lost connection, locked phone, microphone lost), is not saved and gets no review; a message says so.
- **SPK-10** The screen is dark, the microphone is its largest control, and the device doesn't go to sleep during a conversation.

### Session review

- **REV-1** The top line gives the scenario, the difficulty, the duration and the share of the time I spoke. The share is information: not a score, not compared, not charted.
- **REV-2** Four scores out of 100: pronunciation, fluency, grammar, vocabulary. The laptop shows the change from the previous conversation.
- **REV-3** Each mistake shows what I said, the natural version with the changed part highlighted, and a one-line explanation. Every mistake is added to the error bank, and the review says how many were added.
- **REV-4** The sounds I missed, each with the word, the sound, its score and a short tip. The words I was missing, each shown as the word and its meaning, those I asked for with the help button marked « demandé ». Tapping a missing word opens the same small card as a mistake: its English sentence, its explanation and « Signaler ».
- **REV-5** Each correction, a missing word included, has a « Signaler » button opening a form with an optional comment (a bottom sheet on the phone, inline on the laptop). A flagged correction leaves the error bank and is kept, see OBS-4.
- **REV-6** Right after a conversation, the review offers to go on to the due drills or to stop there.
- **REV-7** While the analysis runs, the review says so. If it fails, the conversation is still saved and I can run the analysis again.

### Drills

- **DRL-1** The queue is the corrections due today, the longest overdue first, with a progress bar. The laptop also lists the queue.
- **DRL-2** A sentence appears in French. I press the microphone (or the space bar on the laptop), say it in English, and press again to end my answer; an answer left running stops by itself after 30 seconds. The app shows what it heard, with the differing words marked, and the natural version, which I can listen to in an American voice. I can say it again.
- **DRL-3** I rate the try « À revoir », « Bien » or « Facile »; each button shows when the sentence would come back. Spaced repetition schedules it: « À revoir » brings it back tomorrow.
- **DRL-4** I can skip a sentence (it stays due) or close the queue.
- **DRL-5** At the end a summary shows how many I did, how many went well (good or easy) and how many are to review, my answers with their ratings, and offers to go on to the shadowing or to stop there.

### Shadowing

- **SHD-1** The sentence choice has two sources: « Pour toi » and « Mes fichiers » (two tabs on the phone, side by side on the laptop).
- **SHD-2** « Pour toi » offers six new sentences a day, read by a natural American voice: two loaded with my two weakest sounds, two from my error bank, two useful phrases from scenarios I played recently. Each says where it comes from. The weakest sound comes first. When a source lacks material, each missing slot is filled with a sentence of the same kind (decision A18), under a label that says what it really is; there are always six.
- **SHD-3** I import an audio or video file from the phone or the laptop. A file longer than 10 minutes (or heavier than 500 MB) is refused with a message naming the file, its length and the limit. The app transcribes the file into sentences with their time; I pick one and practise that passage. My imported files stay listed.
- **SHD-4** In practice I listen to the original at normal speed or at 0.75, once or in a loop. Then I record myself while it plays, as many times as I like, at either speed. The loop is for listening only: a recorded try plays the original once and stops by itself at the end of the sentence.
- **SHD-5** After each try I see my pronunciation, rhythm and intonation scores, my intonation curve over the original's, each word of the sentence coloured by its score (with the sound or the flat stress that went wrong), and one tip. The laptop also shows the history of my tries on this sentence, and the picture when the passage comes from a video.
- **SHD-6** Every try is kept with its recording, its scores and its curve.

### Progress

- **PRG-1** Over the last 30 days: a chart of pronunciation and fluency; the number of conversations, the practice time, the streak (and its record), and on the laptop the drills done this month.
- **PRG-2** My past conversations, each opening its review.
- **PRG-3** The sounds I've improved and the ones still to work on, each with its score.
- **PRG-4** The error bank in two tabs, to review and mastered, with their counts; each correction shows its kind and when it's due, a missing word as the word and its meaning; I can see the full list.

### Settings and languages

- **SET-1** Settings hold the interface language, the session length, the priority family, the default difficulty and the account with its sign-out button. They open from the button at the top of Home on the phone and from the sidebar on the laptop. Each choice saves by itself; there is no Save button. A typed session length saves a short pause after the last keystroke when it is valid, and « Enregistré ✓ » then shows next to the field; an invalid one shows a message under the field and isn't saved.
- **LNG-1** The interface is in French or English, French by default, remembered on every device. Every visible string comes from the translation files. The sign-in screen has its own switch.
- **LNG-2** The conversation, the natural versions, the drills' answers and the shadowing sentences are always in English. Explanations and tips follow the interface language, including for past conversations. The drills' prompt sentence is in my native language, whatever the interface language.
- **LNG-3** American English is the reference for scores and voices. The target language, its accent and the native language are stored per user and read from there; no code assumes English, American or French.

### Watching how the AI does

- **OBS-1** Every call to a model or an AI service leaves a trace: the feature, the service and model, the prompt version, the latency, the usage (tokens or seconds of audio) and the cost. Traces of a conversation carry its identifier.
- **OBS-2** Every conversation records how long the interlocutor took to start answering after each of my answers, and how many times I interrupted it.
- **OBS-3** Prompts live in versioned files, never inline in the code, including the instructions sent during a conversation.
- **OBS-4** A flag is kept with my comment, the correction as it was, and links to the conversation, its transcript and the analysis that produced it.
- **OBS-5** My voice is recorded in every saved conversation, one file per conversation, with each line of the transcript timed against it. No screen plays it.

### Constraints

- **CON-1** No API key ever reaches the browser, only tokens that expire within minutes.
- **CON-2** A user can read and write only their own data and files.
- **CON-3** `npm run dev` runs the whole app on the emulators with stand-ins for the AI services, at no cost. `npm test` needs nothing else running and never calls a real model.
- **CON-4** The app never blocks me for cost. A conversation can't run past its cap even if the browser misbehaves.
- **CON-5** Every screen follows the mockups and the brand skill, in both layouts.
- **CON-6** Out of the MVP: everything listed as such in the intent.

## Design

### Overview

```
Browser (React PWA)                                    Services
 microphone ─► audio worklet (16 kHz PCM) ─┬─────────► Gemini Live   (WebSocket, short-lived token)
                                           ├─────────► Azure Speech  (SDK push stream, short-lived token)
                                           └─► level meter (waveform, response delay)
 microphone ─► recorder ─────────────────────────────► Cloud Storage (my voice, one file per conversation)
 Firestore SDK ◄─────────────────────────────────────► Firestore     (users/{uid}/…)
 callable functions ─► Cloud Functions ─┬────────────► Gemini        (analysis, hints, sentences, voice, transcription)
                                        ├────────────► Azure token endpoint
                                        └─► ffmpeg (audio track, cut passages)
```

The browser does the real-time work and writes my records straight to Firestore. The functions do only what needs a secret or a server: tokens, model calls, ffmpeg.

### Layout of the repo

- `app/`: the PWA. `src/screens/` (one folder per screen), `src/audio/` (microphone, playback, pitch), `src/ai/` (the conversation and pronunciation clients, real and stand-in), `src/domain/` (pure rules: plan of the day, scenario of the day, streak, scores, scheduling), `src/locales/fr.json` and `en.json`.
- `functions/`: `src/` (one file per function), `src/ai/` (model clients, real and stand-in), `prompts/` (the versioned prompt files).
- `shared/`: plain TypeScript used by both sides: record types and their zod schemas, the scenario catalogue, the price table, the sounds that speakers of a native language often miss. Each side bundles it at build time, so deployment needs nothing outside `functions/`.
- `e2e/`: Playwright tests. `firestore.rules`, `storage.rules`, `firebase.json` at the root.

### Records

All under `users/{uid}/` in Firestore, files under `users/{uid}/` in Cloud Storage. Costs and data are per user by construction.

| Record | Where | Main fields |
|---|---|---|
| Settings | the `users/{uid}` document | `uiLanguage`, `targetLanguage` (`en-US`), `nativeLanguage` (`fr`), `defaultDifficulty`, `priorityFamily`, `sessionMinutes` |
| Session | `sessions/{id}` | scenario (catalogue id or my sentence, family), difficulty, start, duration, status (`analysing`, `ready`, `analysisFailed`), the four scores, share of the time I spoke, score and count per sound, response delays, interruptions, recording path and format, analysis reference (prompt version, model, trace) |
| Session detail | `sessions/{id}/detail/main` | the transcript: turns with speaker, kind (scene, help question, help answer), text, start and end against the recording; for my turns the words with score, error type and sounds; live hints; missed sounds with tips; missing words; the analysis output as returned |
| Correction | `corrections/{id}` | kind (grammar, vocabulary, phrasing), what I said, natural version, prompt sentence in my native language, explanation in both languages; for a missing word, the word, its meaning and whether I asked for it, in place of what I said; sessions where it was seen and their count, status (`active`, `flagged`), due date, scheduling state, last rating |
| Drill attempt | `drillAttempts/{id}` | correction, what the app heard, rating (empty if I said it again or skipped), date |
| Shadowing sentence | `shadowingSentences/{id}` | text, source (`sound` with the sound, `correction`, `scenario` with the scenario, or `import` with the file and the passage's start and end), whether it fills a missing slot (decision A18), audio path, video path if any, day |
| Shadowing attempt | `shadowingAttempts/{id}` | sentence, recording path, three scores, words with score and error, my intonation curve, speed, date |
| Imported file | `imports/{id}` | name, kind, duration, size, original and audio paths, status (`uploaded`, `transcribing`, `ready`, `failed`), sentences with start and end |
| Flag | `flags/{id}` | correction, session, comment, the correction as it was, analysis reference, date |
| Trace | `traces/{id}` | feature, service, model, prompt version, start, latency, usage (input and output tokens, seconds of audio), cost in USD, session if any, status |
| Day | `days/{yyyy-mm-dd}` | conversation done, drills rated, shadowing tries, practice seconds |

The session is split in two so that Home and Progress read light documents. The day record is what the streak, the done steps of today's session and the practice time are read from; the date is the device's local date.

Files: `sessions/{id}/voice.*`, `shadowing/{sentenceId}/audio.*` and `video.mp4`, `attempts/{attemptId}.wav`, `imports/{id}/original.*` and `audio.m4a`, `voice-cache/{hash}.wav` for generated voice.

### Functions

Cloud Functions 2nd gen, Node.js 24, in a European region shared with Firestore and Storage. All callable functions refuse a caller without the `allowed` claim.

| Function | What it does |
|---|---|
| `beforeSignIn` | Blocking function. Lets a sign-in through, with the `allowed` claim, only for a verified email of the `ALLOWED_EMAILS` parameter signed in with Google; refuses anything else. |
| `startConversation` | Builds the interlocutor's instructions from the prompt files (scenario, difficulty, target and native language). Mints the Gemini token, locked to the model and to that configuration, and the Azure token. Opens the conversation's trace. Returns the tokens, the session id, the trace's id and the texts of the in-conversation instructions (wrap-up, soft wrap-up, help). |
| `speechToken` | Returns an Azure token, for drills, shadowing and the refresh during a conversation. |
| `liveHint` | Given my last answer and the line before it, returns a short fix, a more natural phrasing, both, or nothing. |
| `analyzeSession` | Reads the session detail and my open corrections, asks a Flash model for a structured analysis, writes scores, corrections, missing words and tips, sets the status. Safe to call again. |
| `synthesize` | Returns the audio of an English sentence in the American voice, generated once and cached by sentence and voice. |
| `prepareShadowing` | Creates today's six sentences if they don't exist yet, filling the slots of a source that lacks material. |
| `transcribeImport` | Extracts the audio track with ffmpeg, has Gemini transcribe it with word times, groups the words into sentences. |
| `cutSentence` | Cuts the chosen passage with ffmpeg into an audio file (and a silent video clip for a video), and creates the shadowing sentence. |

Secrets (`GEMINI_API_KEY`, `AZURE_SPEECH_KEY`) are function secrets; the Azure region and the allowlist are parameters.

### The conversation

**Audio.** One `getUserMedia` stream with echo cancellation and noise suppression. One audio worklet turns it into 16 kHz mono PCM frames, sent to three places: Gemini Live, Azure's push stream, and a level meter that draws the waveform and remembers when I last made a sound. A `MediaRecorder` on the same stream records my voice in whatever format the device supports (the format is stored with the session). Gemini's audio comes back as 24 kHz PCM and plays through a queue that is emptied when Gemini signals an interruption. A screen wake lock is held for the duration.

**Gemini Live.** The browser connects with the `@google/genai` SDK and the short-lived token. The configuration is locked in the token by the function: the model, the instructions, the voice, transcription of both sides, session resumption, and automatic activity detection with a silence tolerance set by the difficulty. The token works for one conversation and expires two minutes after the cap, which is what enforces CON-4 on the server side. When Gemini announces the end of the connection, the client reconnects once with its resumption handle; I hear nothing.

**Azure.** Continuous pronunciation assessment without reference text, American English, at the level of the sound, in IPA. Each of my answers comes back with its words, their score, their error type and the score of each sound. Prosody is not requested here (it's only used in shadowing). The token lasts 10 minutes, so it's replaced at minute 8.

**The transcript.** My bubbles show Azure's text, because the scores are attached to its words. The interlocutor's bubbles show Gemini's transcription of its own audio. A word is marked when its score is under 65, with its weakest sound; the same threshold separates Fig from Blue everywhere in the app. After each of my answers of four words or more, `liveHint` is asked for a hint; a short fix shows as a chip ("depends of → on"), a rephrasing as the « Plus naturel » card, and the same answer can get both, as in the laptop mockup.

**Help in French.** The button sends Gemini the help instruction as text, without ending its turn. Until the interlocutor has answered, Azure's results are ignored (it only knows English) and my question is shown from Gemini's transcription. The exchange is kept in the transcript as help question and help answer; the analysis later lists the phrase among the missing words, marked as asked.

**Time.** The timer starts when the connection is ready. At the plan's estimated length, when shorter than the cap, the soft wrap-up instruction is sent. At 9:00 the wrap-up instruction is sent and the banner shows. At 10:00 the client closes the connection.

**The end.** Under one minute, or cut off (the socket closes other than for the planned reconnection, the microphone track ends, the page is closed): nothing is saved, a message says why, and the trace is closed with the usage known so far. Otherwise the client writes the session and its detail with the status `analysing`, uploads the recording, calls `analyzeSession` and opens the review, which listens to the session document.

**Numbers kept.** Pronunciation is the mean score of my words. Fluency is the mean of Azure's fluency score per answer, weighted by length. The score per sound is the mean over its occurrences. The response delay of a turn is the time between my last sound and the first audio of the answer. The share of the time I spoke is my voiced time over mine plus the interlocutor's played time.

### Session analysis

One call to a Flash model with a structured output, validated against a zod schema shared with the app. It receives the transcript, the help exchanges, the live hints (so the review doesn't contradict them), my worst-scored words with their sounds, and my open corrections (identifier, what I said, natural version). It returns:

- grammar and vocabulary scores out of 100, against a rubric written in the prompt;
- the corrections: what I said, the natural version, the kind, a one-line explanation in French and in English, a prompt sentence in my native language for the drill, and the identifier of an existing correction when it's the same mistake again;
- the missing words: the word or phrase, its meaning in my native language, whether I asked for it, and what a drill needs (decision A16): a short English sentence using it, ideally the one I was trying to say, that sentence in my native language, and a one-line explanation in French and in English;
- for each missed sound, a tip about that word, in French and in English.

The function then writes new corrections (due at once), each missing word among them as a vocabulary correction whose natural version is its English sentence, raises the count of repeated ones and makes them due today, and stores the model's raw answer in the session detail, which is what a later flag points to.

Flagging sets the correction's status to `flagged` and writes the flag record; every list and count of the error bank reads active corrections only.

### Drills

The queue is the active corrections whose due date is today or earlier. A first press of the microphone (or the space bar) starts my answer and a second one ends it; the app ends it itself after 30 seconds. What the app "hears" is Azure speech recognition of my answer, through the same microphone path as the conversation. The marked words come from a word-by-word comparison with the natural version (the `diff` library), the same one that highlights the changed part of a correction in the review. The audio of the natural version is requested from `synthesize` as soon as the card appears, so it's ready when I tap « Écouter ».

Scheduling uses `ts-fsrs`, in the browser. My three ratings map to its Again, Good and Easy; its short learning steps are turned off, so the shortest interval is one day. The buttons show the interval the library would give for each rating. A correction with no scheduling state yet gets a new card at its first rating.

### Shadowing

**Sentences for me.** `prepareShadowing` runs the first time I open Shadowing (or reach that step) on a given day. The two error-bank sentences are natural versions taken from my active corrections. The other four come from one Flash call given my two weakest sounds and my recent scenarios. A missing slot is filled in the same call (decision A18). For a sound, when fewer than two have a score: the first sounds, not already taken, of the list of those that speakers of my native language often miss, which is data in `shared/` (for French: th, short i, h, r). For the error bank, when it has fewer than two active corrections, and for the scenarios, when I played none recently: a useful phrase from a scenario of my priority family. The sentence records that it fills a slot, and its label says so. The audio of each is generated at first play by `synthesize`.

**My files.** The browser reads the file's duration and size before uploading and refuses what's over the limits; Storage rules enforce the size. The original goes to Storage with a resumable upload, then `transcribeImport` runs. The file input accepts audio and video together, the likeliest way around the iOS picker bug (to check on the phone). The transcription model gives a time for each word, so a passage is cut at word boundaries; it is cut only when I pick it.

**Practice.** One player for the passage's audio: play, speed (1 or 0.75, pitch preserved), loop. The loop is for listening only. Recording starts the original, plays it once at the chosen speed whatever the loop setting, and captures my voice through the conversation's microphone path. The try ends by itself when the original does:

- the recording goes to Azure with the sentence as reference text and prosody on, which returns the scores and each word's score and error type (flat stress is Azure's "monotone");
- `pitchy` computes my pitch curve from the recording, and the original's from its audio; both are trimmed to the voiced part, smoothed, expressed in semitones around their own median and stretched to the same width, so a slower playback, a lower or higher voice, or one wrong octave in the detection doesn't change the shape; the word labels under the curve use my word times;
- the tip is a template in the translation files, chosen from the result: flat words first, otherwise the weakest sound with its fixed tip (one per sound, written once in both languages), otherwise an encouragement;
- the attempt is saved with a WAV of my recording.

For a video passage, the laptop shows the silent clip beside the sentence, started with the audio at the same speed.

### Home and Progress

All of this is computed in the browser by pure functions in `app/src/domain/`, from the settings, the day records, the sessions of the last 30 days and the active corrections.

- **Plan of the day.** Conversation: 45 % of the session length, rounded, 10 minutes at most (5, 7, 9 and 10 minutes for the four quick choices). Drills: 40 seconds each, as many of the due ones as fit in half of what remains. Shadowing: the rest, about a minute a sentence.
- **Scenario of the day.** The day's number decides the family: even days the priority family, odd days the two others in turn. In that family, the scenario I played longest ago, never-played ones first, in catalogue order. Conversations of today are ignored, so it's stable all day.
- **Streak.** The number of consecutive days with a day record, ending today or yesterday. The record is the longest such run.
- **Weekly scores.** The mean of the last 7 days against the 7 before.
- **Sounds.** A sound's score is its mean over the conversations of the last 14 days, when I said it at least 5 times. To work on: the lowest ones. Improved: up 5 points or more against the 14 days before. Each sound is shown with a fixed example word.
- **Progress.** The chart is one point per day with a conversation, drawn with Recharts.

### Languages

`i18next` with `react-i18next`. The interface language lives in the settings document, mirrored in local storage for the sign-in screen. Dates and numbers use the browser's `Intl` with that language. Scenario titles and descriptions are translation keys; the interlocutor's brief for each scenario is in English, in the prompt files. Texts produced by a model are stored in both languages and shown in the current one. Prompts, Azure and the voices read the target language, the accent and the native language from the settings, never from constants.

### Watching how the AI does

- **Prompts.** One file per prompt and version in `functions/prompts/`, for example `conversation.v1.md`, `conversation-nudges.v1.md`, `live-hint.v1.md`, `session-analysis.v1.md`, `shadowing-sentences.v1.md`, `import-transcription.v1.md`, `voice-style.v1.md`. A loader returns the text and its version. A changed prompt is a new file.
- **Traces.** Features: `conversation`, `liveHint`, `sessionAnalysis`, `drillCheck`, `pronunciationScoring`, `voiceGeneration`, `shadowingSentences`, `fileTranscription`. The functions write their own traces. The browser writes those of the two services it talks to directly: the conversation's, opened by `startConversation`, which returns its identifier (tokens per kind, from the usage Gemini reports), one per Azure stream or request (seconds of audio). Cost is computed when the trace is written, from the price table in `shared/`, which is dated because prices change.
- **Evaluation material.** Flags, transcripts, raw analyses and recordings stay linked by the session identifier, ready for the later evaluation set.

### Security

- Sign-in uses the redirect flow, with the authentication domain set to the app's own hosting domain, which is what Firebase recommends for browsers that block third-party storage, Safari's engine included.
- Firestore and Storage rules: a user reads and writes only under their own `users/{uid}`, and only with the `allowed` claim. Storage rules also limit size and type (audio or video).
- The Gemini token is single-use, locked to its configuration and short-lived; the Azure token lasts 10 minutes. The keys never leave the functions.

### Interface

- React Router for the routes: `/signin`, `/` (Home), `/speak`, `/speak/live`, `/sessions/:id` (review), `/drills`, `/drills/done`, `/shadowing`, `/shadowing/:sentenceId`, `/progress`, `/settings`.
- Navigation as in `docs/mockups/README.md`: a bottom bar with five tabs on the phone, a sidebar on the laptop; the full-screen steps hide the bar.
- Brand tokens (colours, radii, the hairline border, the two font stacks) are defined once as CSS variables and used everywhere. Source Serif 4 at weights 400 and 500 for headings and big numbers, the system font for the rest. Dark surfaces for the conversation and shadowing practice, light for everything else, including the two choice screens. Blue and Fig always beside a word or a number. Touch targets of 44 px or more. Icons are the outline set of the mockups (`lucide-react`).
- Keyboard on the laptop, as the mockups say: space for the microphone, Enter to skip a drill, R to replay in shadowing.
- Installable through `vite-plugin-pwa`: a manifest with the name, the Ivory background and the clay icon of the sign-in screen, and a service worker that caches the app's own files only. No offline use. A new version waits until I press « Recharger » in its banner; the app never reloads by itself.
- Copy follows the brand's tone in both languages, written for each language, « tu » in French.

### Running it locally, stand-ins and tests

`AI_MODE` is `fake` or `real`. In `fake` mode, the default for `npm run dev` and the only mode in tests:

- in the functions, the model clients are replaced by stand-ins that return scripted answers per feature, and the tokens are dummies;
- in the browser, three small interfaces have a real and a scripted implementation: the conversation client (a scripted scene with canned audio), the pronunciation assessor (scripted scores), and the audio input (a generated signal instead of the microphone, which is what lets WebKit run the tests).

Tests, as the stack says:

- **Unit (Vitest):** the pure rules (plan, scenario of the day, streak, scores and sounds, scheduling map, word comparison, tip choice), the trace cost, the prompt loader, each function against its stand-ins.
- **Rules:** own data allowed; another user's data, and a user without the claim, refused; file size and type.
- **End to end (Playwright, Chromium and WebKit with a phone viewport):** one test per success criterion 1 to 9, on the stand-ins. Each screen is also captured at 390 and 1440 px for comparison with the mockups by eye.

The real services are proven by hand, on the iPhone and the Mac (criterion 10).

### Cost

Estimated from the public prices read on 2026-11-30, for 15 minutes a day. To replace with measured figures from the traces.

| Part | Assumption | USD a month |
|---|---|---|
| Conversation (Gemini Live) | 7 minutes a day, about 4 turns a minute, audio at 25 tokens a second, the whole context billed again as input at each turn | about 16 |
| Pronunciation (Azure, standard tier) | about 4.5 hours of audio at 1 USD an hour, prosody (0.30 an hour more) in shadowing only | about 5 |
| Analysis, hints, shadowing sentences (Flash) | one analysis and about 30 hints a day | about 1, doubling on 2027-01-01 |
| Generated voice | about 10 new sentences a day | under 1 |
| Transcription of imports | occasional | cents |
| Firebase | one user | within the free quotas |

Total: about 22 to 24 USD, against a ceiling of about 18 to 20. See decision A1.

### Build order

Small increments, each ending with something I can check. The risky part comes second.

1. **Skeleton.** Workspaces, emulators, `npm run dev`, `npm test`, deploy. Sign-in with the allowlist and the refusal. The shell with both navigations, both languages, Settings, installable. Criteria 1 and 6.
2. **The conversation, bare, on the real devices.** Tokens, the microphone path to Gemini and Azure, the recorder, traces. No design. Answers the risks of group B and gives the first real cost figures.
3. **Speak, complete.** Scenario choice, difficulties, transcript with marks and hints, help in French, timer and wrap-up, the end rules. Criterion 2 and half of 3.
4. **Analysis and review.** Scores, corrections, missing words, missed sounds, flags, the error bank. Criteria 3 and 8.
5. **Drills.** Queue, hearing, voice, ratings and scheduling, summary. Criterion 4.
6. **Shadowing, generated sentences.** Daily sentences, practice, scores, curves, speed and loop.
7. **Shadowing, my files.** Import, limits, transcription, cut, video. Criterion 5.
8. **Home and Progress.** Plan and scenario of the day, the chain, streak, weekly scores, sounds, charts. Criteria 7 and 9.
9. **End to end on the iPhone and the Mac.** Criterion 10, and the cost check against the traces.

## Traceability

| Success criterion | Requirements |
|---|---|
| 1. Install, sign in, land on Home; another account refused | ACC-1 to ACC-3 |
| 2. A 10-minute conversation in each family and a described one; quick answers, interruption, difficulties, help, warning and automatic end | SPK-1 to SPK-4, SPK-7 to SPK-9 |
| 3. Mispronounced words marked live; a review that matches; corrections in the bank | SPK-5, SPK-6, REV-1 to REV-4 |
| 4. A drill from the bank, heard, corrected, played; the rating changes the return | DRL-1 to DRL-5 |
| 5. Shadowing on a weak sound, on the bank and on an imported file; scores, curve, speed, loop; long file refused | SHD-1 to SHD-6 |
| 6. English interface everywhere, kept after a restart | LNG-1, LNG-2, SET-1 |
| 7. Screens follow the mockups and the brand | CON-5 |
| 8. Traces, response delays, recording, flags | OBS-1 to OBS-5, REV-5 |
| 9. The chain from Home, skipping, scenario rotation, session length | HOME-1 to HOME-5, REV-6 |
| 10. Used end to end on both devices, no console errors | all, by hand |

## Checked in the documentation on 2026-11-30

To check again before writing the code that depends on each, as the stack asks.

- **Gemini Live:** model `gemini-3.8-live` (stable). Short-lived tokens are created with `authTokens.create` in `@google/genai` (3.x) on API version `v1beta`, still in preview; they can lock the model and the configuration. An audio session lasts 15 minutes at most, a connection about 10, with resumption by handle. Transcription of both sides, automatic or manual activity detection (not both), text sent mid-session, usage reported per kind of token. Firebase AI Logic's Live support is in preview and lacks this model, usage figures and detection settings on the web, so it isn't used.
- **Other Gemini models:** `gemini-3.8-flash` with `responseJsonSchema` for structured output; `gemini-3.8-flash-tts` for the voice (WAV, 24 kHz, American voices in the extended voice library); `gemini-3.5-transcribe` for word-level times.
- **Azure Speech:** JavaScript SDK 1.53. Unscripted and scripted pronunciation assessment; prosody, IPA and per-syllable scores exist for American English only; content (grammar, vocabulary) assessment was retired, hence Gemini for those. Tokens last 10 minutes and can be replaced on a running recogniser. No local emulator.
- **Firebase:** Node.js 24 runtime; blocking functions need Identity Platform and work in the Auth emulator; a callable function accepts 32 MB at most, so files go to Storage directly; the redirect sign-in needs the authentication domain to be the app's own domain.
- **Libraries:** `ts-fsrs` 6 (needs Node 24, used in the browser), `pitchy` 4, `recharts` 3, `vite-plugin-pwa` 2, `i18next` 27, React Router 8, `ffmpeg-static` 5 (called directly; `fluent-ffmpeg` is archived).
- **Credits:** Google AI Pro gives 10 USD a month of Google Cloud credits that apply to a paid Gemini API key.
