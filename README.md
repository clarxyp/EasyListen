# EasyListen

EasyListen is a Windows tray app for Cantonese learners. Highlight Chinese text in any app, press **Ctrl+Shift+L**, and a small card appears beside the cursor with:

- the original text
- Jyutping
- an English sentence, when one is known or when OpenAI is configured
- Cantonese playback, including a slower replay

The working path is: highlight, shortcut, understand. The card does not ask you to copy the text yourself, switch apps, or open a browser tab.

This repository is the v0.1 prototype. It runs fully offline for pronunciation and for sentences in the built-in glossary. Later versions are described in [ROADMAP.md](ROADMAP.md) and are not implemented.

## Stack

- Electron, for the global shortcut, tray, and frameless popup
- React, TypeScript, and Tailwind CSS, for the card
- Zustand, for popup state
- `to-jyutping` (CanCLID), for on-device Jyutping
- OpenAI Chat Completions, optional, for sentence translation
- Microsoft Edge neural voice `zh-HK-HiuMaanNeural`, with the Windows voice as fallback

API keys stay in the Electron main process. The popup is a sandboxed page and only receives the finished card.

## Architecture

```
src/renderer     React card. No API keys, no clipboard access.
src/preload      The only bridge the page can call.
src/main         Shortcut, selection capture, window, tray.
src/services     Pronunciation, translation, and speech. No Electron imports.
src/shared       Card types, IPC names, and the future-version seams in future.ts.
```

Selection capture saves the current text clipboard, sends Ctrl+C, reads the selection, then writes the previous text back. The captured sentence is not written to disk and is not printed in the log.

Jyutping is computed before any network call. If OpenAI is configured and the sentence is not in the glossary, the card shows the reading immediately and fills in the English sentence when the request returns.

## Requirements

- Windows 10 or 11
- Node.js 20 or newer

Highlight capture uses a Windows keystroke. The sample sentence still works on other systems from the tray menu, but copying a selection does not.

## Local development

```powershell
cd "C:\Users\yipwa\OneDrive\Documents\My Projects\EasyListen"
npm install
copy .env.example .env
npm test
npm run dev
```

Then highlight Chinese text in Notepad, a browser, or Word, and press **Ctrl+Shift+L**.

The app has no main window. Look for the teal icon in the system tray. From that menu you can listen to the current selection, open the sample sentence, or quit.

To open the sample sentence on launch:

```powershell
$env:EASYLISTEN_PREVIEW = "1"
npm run dev
```

Other commands:

```powershell
npm run typecheck
npm run build
npm run preview
```

`npm run build` writes the unpacked app to `out/`. `npm run preview` launches that build. An installer is not part of this version.

Rollup is installed as its WebAssembly build (`@rollup/wasm-node`). Some Windows security policies block Rollup's native binary, and the WASM build runs the same Vite pipeline without that file.

If Windows reports that an Application Control policy blocked `electron.exe`, the window cannot open until that policy allows the Electron binary. `npm test` and `npm run build` do not need to launch it.

If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, retry once with the system certificate store:

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
npm install
```

## Environment

All of these are optional. An empty `.env` is a valid prototype.

| Variable | Default | Role |
| --- | --- | --- |
| `OPENAI_API_KEY` | unset | Sentence translation. When unset, only the built-in glossary supplies English sentences. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Chat Completions model. |
| `TTS_PROVIDER` | `edge` | `edge` tries the Cantonese neural voice, then the Windows voice. `system` skips the network. |
| `TTS_VOICE_CANTONESE` | `zh-HK-HiuMaanNeural` | Edge voice name. |
| `JYUTPING_PROVIDER` | `local` | `api` posts the text to `JYUTPING_API_URL` and falls back to the local dictionary if the response does not line up. |
| `JYUTPING_API_URL` | unset | Required before `api` mode turns on. |
| `JYUTPING_API_KEY` | unset | Sent as `Authorization: Bearer` when set. |
| `EASYLISTEN_HOTKEY` | `CommandOrControl+Shift+L` | Electron accelerator. |
| `EASYLISTEN_PREVIEW` | `0` | Set to `1` to show the sample on startup. |

Jyutping API contract, when you point `JYUTPING_API_URL` at your own service:

```json
{ "text": "請" }
```

Response:

```json
{ "characters": [{ "char": "請", "jyutping": "ceng2" }] }
```

## What the sample shows

The offline card for `請提供個人履歷表` is:

- Jyutping: `ceng2 tai4 gung1 go3 jan4 lei5 lik6 biu2`
- English: Please provide your resume.
- Words: 請提供 / to provide, 個人 / personal, 履歷表 / resume

`to-jyutping` 3.1.1 lists `ceng2` as the first reading of 請 and `cing2` as the second. The sketch in the brief used `cing2`. The app follows the dictionary's first reading and does not override it. Alternate readings are not shown yet.

Unknown sentences still get Jyutping. They do not get a guessed English sentence. Each word gets a definition from the teaching list, or from CC-CEDICT when the teaching list does not have it.

## Tests

```powershell
npm test
```

The tests cover segmentation, the sample card, clipboard restore, the shortcut flow, translation parsing, and speech fallback. They do not call OpenAI or the Edge voice.

## Security and privacy

- Keys are read from `.env` in the main process only. Do not prefix them with `VITE_`.
- `.env` is gitignored. `.env.example` has empty values.
- Captured text is sent to OpenAI only when `OPENAI_API_KEY` is set, and only when the sentence is not already in the local phrase list.
- Captured text is sent to Microsoft's Edge speech endpoint when playback uses the default Cantonese voice.
- When a sentence is not in the built-in phrase list and no OpenAI key is set, that sentence is sent to Microsoft Edge translate for the English line under the buttons.
- The previous clipboard text is held in memory only until the selection has been read. File and image clipboard contents are not restored.
- Logs record counts and provider status, not the sentence and not the key.

## Assumptions

- The foreground app accepts a simulated Ctrl+C. Some secure or elevated windows will not.
- Returning focus to that app takes about 120ms after the popup hides. That delay is a guess.
- A useful card can appear before a remote translation finishes. Playback starts when the reading is ready.
- The built-in glossary is a short teaching list, not a dictionary.
- Mandarin mode, karaoke timing, saved words, flashcards, OCR, PDF, WhatsApp, and a browser extension are types in `src/shared/future.ts` only.

## Known limits

- The popup is a light card. There is no settings window.
- The first Edge playback needs a network connection. If it fails, the Windows voice is used, which may be Mandarin if no `zh-HK` voice is installed. The card says so.
- Captures longer than 2,000 characters are cut, and the card says so.
- Packaging an installer is not set up.
