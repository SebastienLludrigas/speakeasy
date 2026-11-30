# Mockups

The chosen look, compared against two other designs before any code, then updated after the Plan interview. One HTML file and one screenshot per screen, for a phone (390 px wide) and a laptop (1440 px wide). Some phone screens scroll, so their screenshots are taller than a phone screen.

| Screen | Phone | Laptop |
|---|---|---|
| Sign-in | `signin-phone` | `signin-laptop` |
| Sign-in, another account refused | `signin-refused-phone` | `signin-refused-laptop` |
| Home | `home-phone` | `home-laptop` |
| Speak: choosing a scenario | `speak-pick-phone` | `speak-pick-laptop` |
| Speak: the conversation | `speak-phone` | `speak-laptop` (with the help in French) |
| Speak: help in French | `speak-help-phone` | in `speak-laptop` |
| Speak: one minute before the end | `speak-last-minute-phone` | `speak-last-minute-laptop` |
| Session review | `review-phone` | `review-laptop` (with a flag being written) |
| Session review: flagging a correction | `review-flag-phone` | in `review-laptop` |
| Drills | `drill-phone` | `drill-laptop` |
| Drills done, on to shadowing | `drill-done-phone` | `drill-done-laptop` |
| Shadowing: sentences generated for me | `shadowing-for-you-phone` | `shadowing-pick-laptop` (left) |
| Shadowing: my files, import, file too long | `shadowing-files-phone` | `shadowing-pick-laptop` (right) |
| Shadowing: practising | `shadowing-phone` | `shadowing-laptop` |
| Progress | `progress-phone` | `progress-laptop` |
| Settings | `settings-phone` | `settings-laptop` |

## Navigation

- **Phone**: a bottom bar with five tabs: Home, Speak, Drills, Shadowing, Progress. Settings open from the button at the top of Home. The full-screen steps (the conversation, the session review, a drill, shadowing practice, settings) hide the bar and have a back or end button instead.
- **Laptop**: a sidebar with the same five entries, and Settings at the bottom. The two speaking screens (the conversation and shadowing practice) are full-width, with a back button.
- **Today's session**: Home shows the scenario of the day, the length of the session (a button to change it) and three steps with estimated durations. « Commencer la séance » starts the conversation with the scenario of the day; « Changer » opens the scenario choice, with the scenario of the day preselected. When a conversation ends, its review offers to go on to the drills that are due, or to stop there. When the drills are done, a summary offers to go on to the shadowing, or to stop there.
- **Shadowing tab**: opens the sentence choice, which opens practice.

## Notes for whoever builds from them

- The mockups show the French interface. The English interface has the same layout.
- The figures, sentences, names and scores are sample data. Conversation lengths stay within the 10-minute cap.
- One minute before the 10-minute cap, a banner « Plus qu'une minute » appears under the header and the timer turns clay; the interlocutor wraps up the scene with a last question. At 10:00 the conversation ends by itself and opens its review.
- The difficulties are « Facile », « Naturel » and « Exigeant » in French.
- In the review, each correction has a « Signaler » button to flag it as wrong. It opens a short form with an optional comment: a bottom sheet on the phone, inline on the laptop. A word asked for with the help button is marked « demandé ».
- The session length offers four quick choices (10, 15, 20, 30 min) and a free length in minutes.
- The conversation header shows the scenario's difficulty. The sample data uses « Naturel » everywhere, the default difficulty set in the settings.
- The review shows the share of the time I spoke as information, not as a score: on its top line, next to the scenario, the difficulty and the duration (« tu as parlé 58 % du temps »), on the phone and on the laptop. It is not among the scores.
- In the conversation, the help in French shows my question, the interlocutor's answer outside its role (marked « Hors rôle »), then the scene picking up again.
- On the scenario choice, the phone shows one family at a time (the tabs), the laptop shows the three families side by side. The scenario of the day is marked « Du jour ».
- On the sentence choice, the phone shows one source at a time (« Pour toi » or « Mes fichiers »), the laptop shows both side by side. « Pour toi » starts with sentences built around my weakest sounds.
- The Shadowing practice mockups show a sentence cut from an imported video. A generated sentence uses the same screen, without the video.
