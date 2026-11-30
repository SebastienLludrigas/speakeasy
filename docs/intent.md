# Intent: the Speakeasy MVP

## Problem

I'm a French speaker. I read and write English well (around B2/C1), but speaking is my weak point: the words don't come fast enough, I build sentences the French way, and some sounds give me away. I also miss part of what native speakers say when they talk fast. I want to be at ease in English in everyday life (shops, travel, appointments, small talk, making friends) as well as at work, where I'm preparing for AI Engineer interviews (Zurich and remote international roles) and calls with clients.

The speaking apps I know are generic. They let me talk, but they don't remember my mistakes from one session to the next, so I keep making the same ones, and they rarely tell me precisely which sounds I get wrong.

## Proposed outcome

Speakeasy is my personal app for practising spoken English. I talk with an AI by voice in realistic situations, the app notes my mistakes and scores my pronunciation sound by sound, and it brings them back until they're gone: my mistakes as spoken drills, my weakest sounds in shadowing sentences. I also practise shadowing: repeating a native speaker at the same time, to copy their rhythm and intonation. I use it every day for about 15 minutes, on my phone and on my laptop.

### Six sections

- **Home**, the landing page: today's session (a conversation, the phrases due for review, a shadowing exercise), my streak of days in a row, this week's scores and their change, the sounds I most need to work on, and the start button. The app proposes the scenario of the day, at my default difficulty: it rotates through the three families, comes back to my priority family (work, for now) about every other day, and avoids the scenarios I played recently. I can change it before starting. The start button chains the conversation, its review, the drills that are due and the shadowing; I can skip any step, or stop along the way without losing what's done. I choose how long today's session lasts, from four quick choices (10, 15, 20 or 30 minutes) or a free length I type in, and can change it whenever I want; the app fits the conversation, the drills and the shadowing to it. The conversation never takes more than 10 minutes of it, so a longer session means more drills and shadowing. The durations shown are estimates, not timers. A day counts towards my streak as soon as I finish one of the three activities.
- **Speak**: a voice conversation with an AI interlocutor. I pick a scenario and a difficulty, then we talk in real time and it reacts like a real person would. There are three difficulties, easy, natural and demanding (« Facile », « Naturel » and « Exigeant » in French): on easy, it speaks slowly, in short sentences with common words, stays patient and rephrases when I'm stuck; on natural, it speaks at native speed with everyday idioms; on demanding, it speaks fast, with idioms, things left unsaid and the jargon of the job, and it follows up, digs and pushes back on my answers. Scenarios come in three families: everyday life (ordering at a restaurant, shopping, a hotel or an airport, a doctor or a pharmacy, renting a flat, calling customer service, asking the way), social life (meeting someone, small talk with a neighbour or a colleague, talking about a film, a book or the news, telling about my weekend), and work (a job interview, including for an AI Engineer role, a call with a client, a team meeting, presenting a project or a system design). I can also describe any situation in one sentence and the AI plays it. While I talk, the transcript shows my words, with a more natural phrasing when I said something awkward, and marks the words I mispronounced with the sound that went wrong and its score. When I'm stuck, a help button lets me speak French ("I didn't get that", or "how do I say this?"): the interlocutor steps out of its role, answers briefly in French with the English phrase, then picks the scene up again. Another button ends the session. A conversation lasts 10 minutes at most, for now, counted from start to end with both of us talking: the app warns me one minute before the end and the interlocutor wraps up the scene, with a last question for example, then at 10 minutes the conversation ends by itself and I get its review. A conversation that is cut off (a lost connection, a locked phone), or that I end before one minute, is not saved and gets no review.
- **Session review**, shown when a session ends: scores for pronunciation, fluency, grammar and vocabulary, the share of the time I spoke, then each mistake with what I said, the natural version and a one-line explanation, the words I was missing (including those I asked for with the help button), and the sounds I missed, each with the word, its score and a short tip on how to say it. Every mistake goes into my error bank. Each correction has a button to flag it as wrong, with an optional comment; a flagged correction leaves the error bank. The share of the time I spoke is information, not a score: it depends on the scenario, so it sits next to the scenario and the duration at the top, on the phone and on the laptop, and isn't compared with other sessions or charted in Progress.
- **Drills**: spoken exercises built from my error bank. A sentence appears in French, I say it in English out loud, the app shows what it heard and the natural version, and I can listen to it. Then I rate how it went (again, good or easy) and the app schedules the next review with spaced repetition: a sentence I get wrong comes back sooner.
- **Shadowing**: I listen to a sentence said by a native voice, then repeat it at the same time, as many times as I like, at normal speed or slowed down, and in a loop. After each try, the app shows my scores for pronunciation, rhythm and intonation, my intonation curve over the original one, a score per word, and a tip. The sentences come from two sources:
  - **generated by the app**: a natural native voice reads sentences loaded with the sounds I most need to work on, sentences from my error bank and useful phrases from my scenarios, so there's new material every day with no effort;
  - **my own files**: I import an audio or video file of 10 minutes at most from my phone or my laptop (a longer one is refused), the app transcribes it, I pick a sentence, and the app cuts that passage out to practise on.
- **Progress**: my past sessions, each one opening its review, my scores over time, the sounds I've improved and the ones still to work on, and the error bank with what's still to review and what's mastered.

### Two languages for the interface

The interface is in French or in English, my choice, switched in the settings and remembered on every device. French by default. The conversation, the drills' English sentences, the shadowing sentences and the natural versions are always in English; the explanations of my mistakes and the pronunciation tips follow the interface language.

### American English

The MVP teaches American English everywhere: it's the reference for my pronunciation scores, the native voice in the drills and the shadowing, and the voice of the interlocutor.

### Watching how the AI does

From the first day, the app keeps what's needed to measure and improve its AI later:

- Every call to a model or an AI service is traced: which feature made it (conversation, session analysis, drill check, pronunciation scoring, voice generation, transcription of my files), the model or service, the version of the prompt, how long it took, the tokens or seconds of audio used and the cost.
- Every conversation records how long the AI took to start answering after I stopped talking, and how often I interrupted it.
- Prompts live in versioned files, never inline in the code, so a trace always says which prompt produced which result.
- My flags on wrong corrections are kept with the transcript and the analysis they came from. They're the first cases of a future evaluation set.
- My voice in every conversation is recorded, one file per session, linked to the transcript. The MVP has no screen to play it: it's there to check a flagged correction against what I really said, and to evaluate the pronunciation scoring later.

### Kinds of record

- **Session**: a conversation, with its scenario, difficulty, date, duration, transcript, the recording of my voice, my requests for help, scores, the share of the time I spoke and the pronunciation score of each sound I said.
- **Correction**: a mistake from a session (what I said, the natural version, the explanation, its kind: grammar, vocabulary, phrasing), with its spaced-repetition state (when it's next due, how it went last time). The error bank is the list of corrections.
- **Drill attempt**: one try at a correction, with what the app heard and how I rated it.
- **Shadowing sentence**: a sentence to shadow, with its text, its audio and its source (generated, or cut from one of my files).
- **Shadowing attempt**: one try at a shadowing sentence, with my recording, my scores and my intonation curve.
- **Imported file**: an audio or video file I imported, with its transcript.
- **Flag**: a correction I marked as wrong, with my comment and links to its session and analysis.
- **Trace**: one call to a model or an AI service, with the details above.
- **Settings**: interface language, my default difficulty (natural, to start with), my priority scenario family (work, to start with) and the length of today's session (15 minutes, to start with).

### Look and feel

The look follows the brand skill and the mockups in `docs/mockups/`, which I chose after comparing three designs. The speaking screens (Speak and Shadowing) are dark, the others light. It works on a phone (installed on the home screen like an app) and on a laptop, with a layout made for each.

## Affected users and systems

- One user: me, signed in with my Google account. Nobody else can sign in.
- My iPhone (Chrome, app installed on the home screen) and my Mac (Chrome).
- Gemini, for the voice conversation, the session analysis, the generated voice and the transcription of my files, paid with the monthly Google Cloud credits of my Google AI Pro plan.
- Azure AI Speech, for the pronunciation scores, in the conversation and in shadowing, paid on my Azure account.

## Constraints

- The technology in `docs/TECH_STACK.md`.
- No API key ever reaches the browser.
- Everything is kept: sessions and the recordings of my voice, error bank, shadowing sentences, imported files and settings are still there after closing the app, and the same on the phone and the laptop.
- One documented command runs the whole app locally, on emulators, with no real cost.
- Budget: beyond the monthly Google Cloud credits of my Google AI Pro plan (about 8 to 9 USD), I pay at most 10 USD a month, Google Cloud and Azure together. Budget alerts by email are set in the Google Cloud and Azure consoles; the app never blocks me. The voice conversation is by far the most expensive part, and its cost grows faster than its length, which is why a conversation is capped at 10 minutes.
- Not in the MVP: the evaluation suite and an observability dashboard (a later change, built on the traces and flags collected meanwhile); importing from YouTube or other websites; listening exercises (the first candidate for the next version); playing my conversation recordings back in the review; interlocutors with other accents, and choosing the accent I want to acquire; using the app offline; other users; learning a language other than English; a native iOS or Android app.

## Success criteria

1. I can install the app on my iPhone's home screen from Chrome and open it in Chrome on my Mac, sign in with Google, and land on Home. Another Google account is refused.
2. I can hold a 10-minute voice conversation in a scenario from each family (everyday life, social life, work) and in one I describe myself. The AI starts answering quickly after I stop talking, and I can interrupt it. The three difficulties sound clearly different, and the help button gets me an answer in French, then the scene picks up again. The app warns me one minute before the 10-minute limit and the interlocutor wraps up the scene, then the conversation ends by itself and shows its review.
3. During a conversation, the words I mispronounce are marked with the sound that went wrong and its score. When the session ends, its review shows scores, corrections and missed sounds that match what I actually said, and each correction is in the error bank.
4. A drill shows a French sentence from my error bank, hears my English answer, shows the natural version and plays it. My rating changes when the sentence comes back.
5. I can shadow a sentence generated for one of my weakest sounds, a sentence generated from my error bank, and a sentence cut from an audio or video file I imported from my phone and from my laptop. After each try I see my pronunciation, rhythm and intonation scores, my intonation curve over the original, and a score per word. Slowing down and looping work. A file longer than 10 minutes is refused with a clear message.
6. Switching the interface to English changes every screen, on the phone and on the laptop, and it stays that way after a restart.
7. Every screen follows the mockups and the brand, on a phone and on a laptop.
8. After a session, I can find the traces of every model and AI service call it made, with the prompt version, latency, usage and cost, and the response delays of the conversation. The recording of my voice is kept with the session. Flagging a correction keeps it with its transcript and analysis, and removes it from the error bank.
9. From Home, the start button takes me through the conversation, its review, the drills that are due and the shadowing, and I can skip a step. The proposed scenario changes from day to day, and a work scenario comes back about every other day. Changing the length of the session changes what Home proposes.
10. Before it's called done, I've used it end to end on my iPhone and my Mac: a real conversation, its review, a few drills, shadowing with both kinds of sentences, and the progress screen, with no errors in the browser console. Passing tests is necessary, but it isn't enough.

### In real life

The criteria above say the app works. What tells me it was worth it shows outside the app, after a few weeks of daily use:

- I feel more and more like speaking English in everyday life, with my wife for example, who speaks it very well.
- I switch from French to English subtitles when I watch films and series, which I already watch in English.

## Open questions

- The length of today's session can be picked from quick choices or typed in. Whether to keep both or only the typed length is to decide once I've used it.
- The evaluation suite comes as a later change: an annotated set of transcripts to measure how many mistakes the analysis finds and how many of its corrections are right, LLM-as-a-judge scores for the explanations and the conversation, and a dashboard. Which tool fits best (Genkit, Langfuse or another) is a Design decision.
- What a month of daily use really costs. Estimated from the public prices, 15 minutes a day (with a conversation of about 7 minutes) costs about 15 to 17 USD a month, Google Cloud and Azure together, which fits in the budget above with little margin. To check against the traces after two weeks of real use, before deciding whether the 10-minute cap on a conversation can be raised.
- Later versions may add listening exercises, interlocutors with other accents to train my ear (American, British, Indian and others), and a setting for the accent I want to acquire. The MVP is American only, but the accent is set per user rather than assumed in the code.
- Speakeasy may later open to the public: open sign-up with usage limits, paid plans with a quota of speaking minutes, apps on the App Store, Google Play and desktop, and GDPR compliance for voice data. None of this is in the MVP, but the design shouldn't close the door: data and costs stay per user, and nothing assumes a single user beyond the sign-in allowlist.
- Speakeasy may later work the other way too: English speakers learning French, with scenarios and explanations made for them. The MVP only teaches English, but the code speaks of a target language and a native language, set per user, rather than assuming English and French, so this can come as a later change.