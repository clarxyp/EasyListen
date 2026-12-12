# EasyListen roadmap

v0.1 is the version in this repository. Later sections are design notes. They are not built. The type names in `src/shared/future.ts` are the seams those versions can attach to. `LessonCard.characters` already stores a string index and a Jyutping syllable for each character so highlighting does not require a new card shape. `LessonCard.mode` is `cantonese` today and can become `mandarin` without renaming the field.

The product constraint for every version: highlight, shortcut, understand, in under three seconds and in under two clicks. The user should not have to copy text by hand, switch applications, or open a browser tab.

## v0.1 — Prototype (this build)

A Windows tray app. Ctrl+Shift+L reads the highlighted text, opens a 420px card beside the cursor, and shows Chinese, Jyutping, glossary or OpenAI English, and Cantonese playback with a slower replay.

Out of this version on purpose: character highlighting, karaoke, saved vocabulary, flashcards, OCR, PDF, WhatsApp, a browser extension, Mandarin mode, and a mixed-language mode.

## v0.2 — Capture and packaging

Make the shortcut reliable in more apps, then ship an installer.

- Read the selection through Windows UI Automation when Ctrl+C is blocked or would disturb the clipboard.
- Restore non-text clipboard formats, not only text.
- Add a small settings window for the shortcut and the voice.
- Show alternate Jyutping candidates. 請 is `ceng2` first and `cing2` second in the current dictionary, and the card shows only the first.
- Package the app so it does not need a terminal.

The listen flow in `src/main/listen/listenFlow.ts` already takes the capture step as an injected function, so a UI Automation capture can replace the keystroke without changing the card.

## v0.3 — Highlighting and karaoke

Highlight the character that is being spoken.

- Use `LessonCard.characters[].index` to mark the active character.
- Ask the speech provider for word timings and map them onto those indexes (`KaraokeTrack`, `TimedCharacter`).
- Add a karaoke control only after timings are real. Do not animate against guessed durations.

Playback already returns one audio clip that the card can play at two speeds. Timings can ride along with that clip later.

## v0.4 — Vocabulary and flashcards

Save a word from the card in one click.

- `VocabularyRepository` stores the word, Jyutping, gloss, source sentence, and time.
- Persistence stays on this machine.
- `FlashcardGenerator` builds cards from saved words. Review stays inside the tray app.

The word rows already have stable `start` and `end` indexes, which is enough to know which word was saved.

## v0.5 — Text that is not selectable

Cover text the shortcut cannot copy.

- `OcrService` reads a screenshot region.
- A PDF source (`DocumentTextSource` with id `pdf`) feeds the same lesson pipeline as a highlight.

The lesson pipeline should stay the same: text in, card out. OCR and PDF are other ways to obtain that text.

## v0.6 — Where the text lives

- WhatsApp as another `DocumentTextSource`.
- A browser extension that sends the current selection to the desktop app.

The extension is a client of the same card, not a second translator. The desktop app remains the place where keys and speech live.

## v0.7 — Mandarin and mixed text

- `LanguageMode` already includes `mandarin`. Speech currently rejects it on purpose.
- Mandarin mode needs its own reading source, voice, and translation prompt. It should not reuse Jyutping.
- Mixed Chinese and English already survives segmentation: Latin runs stay in the reading line. A real mixed mode still needs rules for which language to speak and which words to gloss.

## Not planned as separate products

A website, a mobile app, and user accounts are not required for the workflow above. Add them only if a later version cannot keep highlight, shortcut, and the card on the same machine.
