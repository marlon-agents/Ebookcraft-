# Ebookcraft Architecture

Ebookcraft is an open-source (MIT) interactive audiobook reader, multi-voice mixer, and client-side EPUB/Markdown-to-audiobook studio built in **React + TypeScript + Vite + Web Audio API**.

## 1. Clean-Room Design Methodology

The frontend architecture of Ebookcraft was informed by passive, read-only structural observation of modern interactive audiobook UX patterns using [REA (Reverse Engineer Anything)](https://github.com/morluto/rea) against public landing-page frontend bundles (`19` ES modules inspected via CDP, `51,513` AST nodes parsed without executing protected or authenticated flows):

- **Single-source-of-truth playback cursor**: Keeping playback clock, active segment, speaker attribution, and canvas waveform level synchronized through one deterministic state controller.
- **Word-level alignment tuples**: Storing `[startMs, endMs, segmentId]` tokens per word so users can track reading progress live and click any word to seek audio directly to that offset.
- **Separate preview / audition channel**: Isolating character voice sticker previews and sound-effect auditions from the main book playback timeline.
- **Modular i18n & tactile book spread**: Combining a paper-textured spread (`Fraunces`, `IM Fell English`, `Inter`, `DM Mono`) with an interactive bookshelf spine selector and locale switcher.

> **Clean-Room Guarantee**: Zero proprietary code, audio recordings, illustrations, copyrighted texts, or branding were copied into this repository. Every component, synthesizer, parser, cover SVG, and public-domain excerpt in Ebookcraft is original MIT-licensed implementation.

## 2. System Layers

```
src/
├── audio/
│   ├── types.ts                  # BookRecord, BookChapter, SpeechSegment, WordToken, VoiceProfile
│   ├── syncEngine.ts             # O(log n) binary-search word cursor + cadence timing builder
│   ├── sfxMixer.ts               # Procedural Web Audio API SFX & RIFF/WAV PCM16 synthesizer
│   └── providers/
│       └── ttsProviders.ts       # Web Speech API, OpenAI/Kokoro BYOK, ElevenLabs timestamp alignment
├── studio/
│   ├── ebookParser.ts            # Browser-side EPUB (JSZip OPF/spine) + Markdown/TXT parser
│   ├── dialogueSegmenter.ts      # Narrator vs quoted/em-dash dialogue & speaker/SFX inference
│   └── exporter.ts               # Open exports: Project JSON, WebVTT, SRT, and WAV audio
├── data/
│   └── publicDomainBooks.ts      # Curated public-domain literature with cast profiles & SFX cues
├── i18n/
│   ├── translations.ts           # Typed dictionaries (EN, PT-BR, ES, FR)
│   └── I18nContext.tsx           # Persistent language state
└── components/
    ├── Bookshelf/BookshelfHero.tsx
    ├── Reader/OpenBookSpread.tsx
    ├── Reader/WaveformCanvas.tsx
    ├── Cast/CastShowcase.tsx
    ├── Cast/VoiceStickers.tsx
    ├── Catalog/CatalogWall.tsx
    ├── Studio/CraftStudioPage.tsx
    └── Settings/TtsSettingsModal.tsx
```

## 3. Word Synchronization & Audio Synthesis

1. **Timing Index (`src/audio/syncEngine.ts`)**:
   - `buildTimedSegments` weights each token by character length and punctuation pauses (`[,;:—]` vs `[.!?…]`) to build contiguous `[startMs, endMs]` intervals.
   - `findActiveWordIndex` resolves any playback timestamp `currentMs` in $O(\log n)$ time via binary search.
   - `getSeekMsForWord` maps clicks on any rendered word button directly back to its `startMs`.

2. **Pluggable Audio Modes**:
   - **Demo Synth (`demo-synth`)**: Generates an uncompressed 16-bit mono WAV (`synthesizeAlignedDemoWav`) whose cadence and pitch contour follow each character's `VoiceTimbre`, guaranteeing deterministic offline playback & timeline scrubbing in any environment.
   - **Web Speech API (`web-speech`)**: Uses `SpeechSynthesisUtterance` with `onboundary` (`charIndex`) mapped via `buildWordCharOffsets` to highlight words live using native OS voices.
   - **BYOK Endpoints (`byok-openai` / `byok-elevenlabs`)**: Optional Bring-Your-Own-Key adapters for OpenAI `/v1/audio/speech`, self-hosted **Kokoro-FastAPI** / **Piper**, or ElevenLabs `/with-timestamps` (converting character alignments into `WordToken[]`). Keys remain strictly in browser memory.

3. **Procedural Web Audio SFX (`src/audio/sfxMixer.ts`)**:
   - Synthesizes `rain`, `harbor-waves`, `footsteps`, `door-creak`, `page-turn`, and `chime` dynamically using filtered noise buffers, LFOs, and FM oscillators — requiring zero external audio assets.
