# Ebookcraft Desktop (Rust)

Lightweight native Rust launcher, loopback static server, and offline audiobook WAV/VTT/SRT/JSON converter built with **zero external crate or C/WebKitGTK dependencies** (`std` only).

## Why Pure Rust?

- Compiles and tests in under 1 second on Linux, macOS, and Windows without system GTK/WebKit header mismatches.
- Serves the Vite production build (`../dist`) over `127.0.0.1` and launches a chromeless native `--app=` desktop window automatically.
- Includes a native-speed offline `convert` subcommand for batch-generating `.wav`, `.vtt`, `.srt`, and `.json` files from manuscripts on disk.

## Usage

First build the frontend bundle at the repository root:

```bash
npm install
npm run build
```

Then run or build the Rust desktop binary:

```bash
cd desktop
cargo test
cargo run --release
```

### Batch CLI Conversion

```bash
cargo run --release -- convert ../path/to/chapter.md --out ./audiobook-output
```
