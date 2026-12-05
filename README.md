# Ebookcraft

> **Open-source interactive audiobook reader, multi-voice cast mixer, and browser EPUB-to-audiobook studio.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Ebookcraft** brings tactile open-book reading together with word-level audio synchronization, multi-character voice attribution, procedural Web Audio sound effects, and a zero-backend Studio that converts `.epub`, `.md`, and `.txt` manuscripts into structured, exportable audiobooks right in your browser.

---

## Key Features

- **Interactive Bookshelf & Open-Book Synced Reader**: Browse book spines on a theatrical shelf and click any word in the spread to jump audio playback directly to that exact timestamp ($O(\log n)$ binary-search word cursor + `<canvas>` waveform progress).
- **Multi-Voice Character Cast & Stickers**: Separate narrator prose from character dialogue with distinct pitch, cadence, and timbre profiles, plus interactive voice audition stickers.
- **Procedural Web Audio SFX Mixer**: Built-in real-time synthesized sound cues (`rain`, `harbor-waves`, `footsteps`, `door-creak`, `page-turn`, `chime`) powered solely by the Web Audio API — no proprietary audio files required.
- **Ebookcraft Studio (`.epub` / `.md` / `.txt` → Audiobook)**:
  - Parses EPUB archives client-side via `JSZip` (`META-INF/container.xml` → OPF manifest & spine chapters).
  - Auto-segments narrator vs. quoted / em-dash dialogue, infers speakers & SFX cues, and lets you reassign voices per segment.
  - Exports **Ebookcraft Project JSON**, **WebVTT (`.vtt`)**, **SubRip (`.srt`)**, and **16-bit PCM WAV (`.wav`)** with zero vendor lock-in.
- **Pluggable TTS Engines**:
  - **Demo Synth (Offline WAV)** — works out of the box everywhere, zero setup.
  - **Browser Web Speech API** — native OS voices with `onboundary` word tracking.
  - **BYOK Endpoints** — bring your own endpoint/key for OpenAI `/v1/audio/speech`, self-hosted **Kokoro-FastAPI / Piper**, or **ElevenLabs** (`/with-timestamps`).
- **Public-Domain Catalog & Multilingual UI (`EN`, `PT-BR`, `ES`, `FR`)**: Includes classic public-domain works ready for synced listening and remixing.

---

## Quick Start

```bash
git clone https://github.com/marlon-agents/Ebookcraft-.git
cd Ebookcraft-
npm install
npm run dev
```

### Verification & Production Build

```bash
npm run typecheck
npm test -- --run
npm run build
npm run preview -- --port 4173
```

---

## Documentation

- [Architecture & Clean-Room Design](docs/architecture.md)
- [Contributing Guide](CONTRIBUTING.md)

## License

Released under the [MIT License](LICENSE). All bundled sample literature is strictly in the public domain.
