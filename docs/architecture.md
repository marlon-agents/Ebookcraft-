# Ebookcraft Architecture

Ebookcraft is an MIT-licensed audiobook reader, dialogue segmenter, and browser-side EPUB/Markdown converter built in **React + TypeScript + Vite + Web Audio API**.

## 1. Core Design Decisions

- **Single playback clock**: One state controller keeps the playback timestamp, active speech segment, speaker label, and waveform progress indicator synchronized.
- **Word-level alignment tuples**: Storing `[startMs, endMs, segmentId]` per word lets the reader highlight the active token during playback and jump directly to `startMs` when any word is clicked.
- **Isolated preview audio**: Character voice auditions and synthesized sound effects run independently from the active chapter playback timeline.
- **Print-inspired typography and localization**: CSS tokens pair display and book serifs (`Fraunces`, `IM Fell English`) with sans and monospace controls (`Inter`, `DM Mono`), a bookshelf spine selector, and four UI locales (`en`, `pt-BR`, `es`, `fr`).

All parsers, audio synthesizers, cover SVG components, UI views, and included public-domain excerpts in this repository are original MIT-licensed code with no external runtime dependencies or third-party media assets.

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
    ├── CoverArtwork.tsx          # Clothbound / tripartite editorial cover SVG
    ├── Bookshelf/BookshelfHero.tsx
    ├── Reader/OpenBookSpread.tsx
    ├── Reader/WaveformCanvas.tsx
    ├── Cast/CastShowcase.tsx
    ├── Cast/VoiceStickers.tsx
    ├── Catalog/CatalogWall.tsx
    ├── Docs/ArchitecturePage.tsx
    ├── Layout/Header.tsx
    ├── Layout/Footer.tsx
    ├── Studio/CraftStudioPage.tsx
    └── Settings/TtsSettingsModal.tsx
```

## 3. Word Synchronization & Audio Synthesis

1. **Timing Index (`src/audio/syncEngine.ts`)**:
   - `buildTimedSegments` weights each token by character length and punctuation pauses (`[,;:—]` vs `[.!?…]`) to build contiguous `[startMs, endMs]` intervals.
   - `findActiveWordIndex` resolves any playback timestamp `currentMs` in $O(\log n)$ time via binary search.
   - `getSeekMsForWord` maps clicks on any rendered word button directly back to its `startMs`.

2. **Pluggable Audio Modes**:
   - **Demo Synth (`demo-synth`)**: Generates an uncompressed 16-bit mono WAV (`synthesizeAlignedDemoWav`) whose cadence and pitch contour follow each character's `VoiceTimbre`, providing deterministic offline playback and timeline scrubbing without network calls.
   - **Web Speech API (`web-speech`)**: Uses `SpeechSynthesisUtterance` with `onboundary` (`charIndex`) mapped via `buildWordCharOffsets` to highlight words live using native OS voices.
   - **BYOK Endpoints (`byok-openai` / `byok-elevenlabs`)**: Optional Bring-Your-Own-Key adapters for OpenAI `/v1/audio/speech`, self-hosted **Kokoro-FastAPI** / **Piper**, or ElevenLabs `/with-timestamps` (converting character alignments into `WordToken[]`). Keys remain strictly in browser memory.

3. **Procedural Web Audio SFX (`src/audio/sfxMixer.ts`)**:
   - Synthesizes `rain`, `harbor-waves`, `footsteps`, `door-creak`, `page-turn`, and `chime` dynamically using filtered noise buffers, LFOs, and FM oscillators without loading external audio files.
