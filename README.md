# Ebookcraft

Word-synced audiobook reader, multi-voice dialogue segmenter, and client-side EPUB/Markdown-to-audiobook converter with a zero-dependency Rust desktop runner.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live Site](https://img.shields.io/badge/GitHub%20Pages-Live%20App-0B1726.svg)](https://marlon-agents.github.io/Ebookcraft-/)
[![CI](https://github.com/marlon-agents/Ebookcraft-/actions/workflows/ci.yml/badge.svg)](https://github.com/marlon-agents/Ebookcraft-/actions/workflows/ci.yml)

**Live GitHub Pages App:** [https://marlon-agents.github.io/Ebookcraft-/](https://marlon-agents.github.io/Ebookcraft-/)

**Navigation:** [Walkthrough](#walkthrough) · [Product Views](#product-views) · [Comparison](#feature-comparison) · [Conversion Pipeline](#epub-markdown-and-text-conversion) · [Quick Start](#quick-start) · [Rust Desktop CLI](#rust-desktop-edition-desktop) · [GitHub Pages](#github-pages-deployment) · [Repository Metadata](#recommended-github-repository-metadata)

![Ebookcraft open-book audiobook reader, bookshelf spine selector, and EPUB studio banner](docs/assets/og-banner.png)

---

## Walkthrough

An 18-second recording of the production build showing bookshelf spine selection, word-level click-to-seek playback, Studio manuscript segmentation, and public-domain catalog filtering:

![Ebookcraft walkthrough demonstrating bookshelf selection, word-synced reading, Studio segmentation, and catalog filtering](docs/assets/ebookcraft-demo.gif)

Full-resolution recording (1280x720 WebM, 18.3s): [`docs/assets/ebookcraft-demo.webm`](docs/assets/ebookcraft-demo.webm)

---

## Product Views

### 1. Open-Book Reader and Word-Synced Playback

![Ebookcraft Open-Book Reader with bookshelf spines, waveform canvas, and word-level playback controls](docs/assets/screenshot-reader.png)

- **Bookshelf and two-page spread**: Select any edition from the flanking book spines to load its text, cast profiles, and chapter audio timeline.
- **Word-level click-to-seek (`O(log n)`)**: Every word token stores `[startMs, endMs, segmentId]`. Clicking any word in the spread resolves its timestamp via binary search (`findActiveWordIndex` / `getSeekMsForWord`) and seeks playback directly to that offset.
- **Canvas waveform and speed controls**: Real-time playback progress bar on `<canvas>`, adjustable playback rate, and inline switching between **Demo Synth (Offline WAV)**, **Browser TTS (Web Speech API)**, and **BYOK Endpoints**.
- **Web Audio SFX palette**: Six procedural sound cues (`rain`, `harbor-waves`, `footsteps`, `door-creak`, `page-turn`, `chime`) synthesized dynamically with filtered noise buffers, LFOs, and FM oscillators (`src/audio/sfxMixer.ts`) without loading external audio files.

### 2. Browser EPUB, Markdown, and Text Studio

![Ebookcraft Studio parsing H. G. Wells The War of the Worlds into narrator and character segments with JSON, VTT, SRT, and WAV export](docs/assets/screenshot-studio.png)

- **Client-side manuscript parsing**: Reads `.epub` archives directly in browser memory via `JSZip` (`META-INF/container.xml` -> OPF manifest and spine XHTML chapters), alongside `.md` and `.txt` files (`src/studio/ebookParser.ts`).
- **Automated dialogue segmentation**: Splits paragraphs into narrator prose and quoted or em-dash dialogue, detects speaker tags (such as `said Ogilvy`, `asked Henderson`, and Portuguese/Spanish equivalents), infers ambient SFX cues, and allows manual per-segment voice reassignment (`src/studio/dialogueSegmenter.ts`).
- **Open export formats**: Export structured **Ebookcraft Project JSON** (`ebookcraft-project/v1`), **WebVTT (`.vtt`)** with `<v Speaker>` voice tags, **SubRip (`.srt`)**, and **16-bit mono 22.05 kHz PCM WAV (`.wav`)** (`src/studio/exporter.ts`).

### 3. Public-Domain Catalog and Multi-Locale UI

![Ebookcraft Public-Domain Catalog displaying eight classic editions with clothbound-style SVG covers and language/genre filters](docs/assets/screenshot-catalog.png)

- **Eight bundled public-domain works**: *A Scandal in Bohemia*, *Treasure Island*, *Pride and Prejudice*, *Romeo and Juliet*, *Dom Casmurro*, *Frankenstein*, *The Time Machine*, and *Alice's Adventures in Wonderland*, plus *The War of the Worlds* excerpt preloaded in Studio.
- **Clothbound-style SVG cover plates**: Procedural tripartite editorial covers rendered in [`CoverArtwork.tsx`](src/components/CoverArtwork.tsx) with zero external image assets.
- **Filterable catalog and localization**: Search by title or author, filter by genre or book language (`en`, `pt-BR`), and switch UI locales between `EN`, `PT-BR`, `ES`, and `FR`.

---

## Feature Comparison

| Capability | Ebookcraft Web App | Ebookcraft Rust Desktop (`desktop/`) | Typical Cloud TTS Readers |
| --- | --- | --- | --- |
| **Execution environment** | Static React + TypeScript SPA in browser | Single `std`-only Rust binary + loopback HTTP (`127.0.0.1`) | Remote server / proprietary app |
| **EPUB, Markdown & TXT parsing** | Client-side `.epub` (JSZip), `.md`, `.txt` | Offline `.md` and `.txt` batch CLI (`convert`) | Server-side upload required |
| **Multi-voice dialogue segmentation** | Quoted & em-dash speaker routing + cast profiles | Automatic speaker detection + timbre pitch offsets | Manual or paid tier only |
| **Word-level synchronization** | `O(log n)` binary-search token cursor + click-to-seek | Deterministic `TimedWord` timestamps exported to JSON/VTT/SRT | Often sentence-level or locked |
| **Offline audio & SFX synthesis** | 16-bit PCM WAV + 6 Web Audio API procedural SFX | Native Rust 22.05 kHz 16-bit PCM WAV synthesizer | Requires internet connection |
| **External TTS compatibility** | Browser Web Speech, OpenAI, Kokoro-FastAPI, Piper, ElevenLabs | Serves web UI for browser/BYOK TTS; native offline WAV CLI | Locked to single vendor API |
| **Open exports** | Project JSON, WebVTT (`.vtt`), SRT (`.srt`), WAV (`.wav`) | `project.json`, `chapter.vtt`, `chapter.srt`, `chapter.wav` | Proprietary audio only |
| **License & telemetry** | MIT License, zero backend, zero tracking | MIT License, zero external Cargo crates or WebKitGTK deps | Proprietary / account required |

### Supported TTS & Audio Backends

| Mode | Where It Runs | Word Tracking Method | Setup Required |
| --- | --- | --- | --- |
| **Demo Synth (`demo-synth`)** | Browser / Rust CLI | Deterministic word-token clock + RIFF/WAV PCM16 audio | None (default offline mode) |
| **Web Speech API (`web-speech`)** | Local OS speech engine | `SpeechSynthesisUtterance.onboundary` (`charIndex`) | None (browser-dependent voices) |
| **OpenAI-Compatible BYOK (`byok-openai`)** | OpenAI `/v1/audio/speech`, local **Kokoro-FastAPI**, **Piper**, or **LocalAI** | Estimated word cadence + MP3 audio playback | User endpoint URL + optional key in session memory |
| **ElevenLabs BYOK (`byok-elevenlabs`)** | `api.elevenlabs.io/.../with-timestamps` | Character-level alignment mapped to `WordToken[]` | User API key in browser session memory |

---

## EPUB, Markdown, and Text Conversion

Ebookcraft acts as a local, zero-backend **EPUB-to-audiobook converter** and **word-synced reader** built around inspectable data structures:

1. **Archive & text ingestion (`src/studio/ebookParser.ts`)**: Unpacks `.epub` files in memory via `JSZip`, reads `META-INF/container.xml` to locate the `.opf` package document, extracts Dublin Core metadata (`dc:title`, `dc:creator`), and walks `<spine>` items in reading order. Markdown headings (`#`, `##`) and plain text paragraphs are split into chapter blocks.
2. **Dialogue & SFX segmentation (`src/studio/dialogueSegmenter.ts`)**: Separates narrative paragraphs from spoken dialogue, assigns speaker profiles (`narrator` and named `character` voices with distinct pitch, rate, and `VoiceTimbre`), and tags matching paragraphs with procedural Web Audio SFX cues.
3. **Timing & alignment (`src/audio/syncEngine.ts`)**: Weights each word by character length and punctuation pauses (`[,;:—]` and `[.!?…]`) to produce contiguous `[startMs, endMs]` spans per word token.
4. **Open serialization (`src/studio/exporter.ts`)**: Produces standard **WebVTT** (`<v Speaker>`), **SRT** (`[Speaker]`), **Ebookcraft Project JSON**, and **RIFF/WAVE 16-bit PCM** files ready for media players, subtitle editors, or external TTS workflows such as Kokoro or Piper.

---

## Quick Start

### Prerequisites

- Node.js 22+ and npm
- Rust toolchain (`cargo`, `rustc` 2021 edition) for the optional native desktop runner

### Run the Web App Locally

```bash
git clone https://github.com/marlon-agents/Ebookcraft-.git
cd Ebookcraft-
npm install
npm run dev
```

### Typecheck, Test, and Build

```bash
npm run typecheck
npm test -- --run
npm run build
```

For subpath builds (such as GitHub Pages):

```bash
GITHUB_PAGES_BASE=/Ebookcraft- npm run build
```

---

## Rust Desktop Edition (`desktop/`)

The [`desktop/`](desktop/README.md) directory provides a pure-Rust companion binary (`ebookcraft-desktop`) compiled strictly against the Rust standard library (`std` only) with zero third-party Cargo crates and zero C/WebKitGTK system dependencies.

### Build and Launch the Desktop Window

First build the frontend bundle at the repository root, then compile and run the Rust binary:

```bash
npm install
npm run build
cd desktop
cargo test
cargo run --release
```

By default, `ebookcraft-desktop serve` locates `dist/`, binds strictly to loopback (`127.0.0.1`), exposes `/api/health`, and launches a chromeless native browser window (`--app=`).

```text
USAGE:
  ebookcraft-desktop [serve] [--dist <DIR>] [--port <PORT>] [--headless]
  ebookcraft-desktop convert <INPUT.txt|md> --out <OUT_DIR> [--wpm <N>]
  ebookcraft-desktop --help | --version
```

### Offline Batch CLI Conversion

Convert any Markdown or plain-text manuscript directly from the terminal into aligned WAV audio, WebVTT, SRT, and JSON:

```bash
cd desktop
cargo run --release -- convert ../path/to/manuscript.md --out ./audiobook-out --wpm 150
```

Outputs in `./audiobook-out/`:
- `chapter.wav` (22.05 kHz mono 16-bit PCM WAV)
- `chapter.vtt` (WebVTT with `<v Speaker>` cues)
- `chapter.srt` (SubRip cues)
- `project.json` (timed segment and word JSON)

---

## GitHub Pages Deployment

The repository includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which runs on pushes to `main` and `workflow_dispatch`:

1. Runs `npm ci`, `npm run typecheck`, and `npm test -- --run`.
2. Builds the Vite bundle with `GITHUB_PAGES_BASE=/Ebookcraft-`.
3. Runs `cargo test` and `cargo build --release` inside `desktop/`.
4. Deploys `dist/` to GitHub Pages at:

**[https://marlon-agents.github.io/Ebookcraft-/](https://marlon-agents.github.io/Ebookcraft-/)**

To enable deployment on a fresh fork or repository: open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

---

## Recommended GitHub Repository Metadata

To apply consistent repository metadata and search topics on GitHub using the `gh` CLI:

```bash
gh repo edit marlon-agents/Ebookcraft- \
  --description "Open-source word-synced audiobook reader, multi-voice EPUB/Markdown studio, and Rust desktop CLI" \
  --homepage "https://marlon-agents.github.io/Ebookcraft-/" \
  --add-topic audiobook \
  --add-topic epub \
  --add-topic epub-to-audiobook \
  --add-topic text-to-speech \
  --add-topic web-audio \
  --add-topic webvtt \
  --add-topic kokoro-tts \
  --add-topic react \
  --add-topic typescript \
  --add-topic rust
```

---

## Documentation

- [System Architecture (`docs/architecture.md`)](docs/architecture.md)
- [Rust Desktop Companion (`desktop/README.md`)](desktop/README.md)
- [Contributing Guidelines (`CONTRIBUTING.md`)](CONTRIBUTING.md)

## License

Released under the [MIT License](LICENSE). All bundled sample literature is in the public domain.
