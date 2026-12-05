# Contributing to Ebookcraft

Thank you for your interest in contributing to **Ebookcraft**, an open-source interactive audiobook reader, multi-voice mixer, and EPUB/Markdown-to-audiobook studio.

## Development Setup

```bash
git clone https://github.com/marlon-agents/Ebookcraft-.git
cd Ebookcraft-
npm install
npm run dev
```

## Verification Checks

Run all checks before opening a pull request:

```bash
npm run typecheck
npm test -- --run
npm run build
```

## Clean-Room & Licensing Guidelines

- All contributions are licensed under the [MIT License](LICENSE).
- Demo books and excerpts included in `src/data/` must be strictly **public domain** or openly licensed with explicit attribution.
- Do not commit API keys, proprietary audio assets, or copyrighted texts.
