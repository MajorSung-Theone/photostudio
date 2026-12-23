# Changelog

## [1.0.0] — 2026-12-23

First public release.

### Added

- PhotoStudio: local, offline, Chinese-first Photoshop-style image editor built on
  Electron 45 + plain HTML/CSS/JS.
- Canvas engine: layers, selections (rectangle / ellipse / lasso), brush, eraser,
  bucket, text and shape layers, six adjustments, 40-step history, PNG/JPG export,
  `.pstudio` project format.
- Built-in AI assistant via OpenAI Agents SDK + local Magpie gateway: streaming,
  tool calls, approval for destructive edits, per-turn undo, context compaction,
  image/text attachments, red-box image replacement.
- MCP stdio server (`--mcp`) with 22 `photo_*` tools for Doubao, Claude Desktop,
  Cursor, Codex and other MCP clients.
- macOS x64 and Windows x64 builds (Windows cross-built, not yet tested on a real
  Windows machine).
- Chinese user manual (Markdown, HTML, PDF), Doubao setup guide, MCP protocol
  reference and AI harness architecture notes.
- Tests: in-app selftest 366/371, QA E2E 39, real Magpie E2E 28, upload E2E 16,
  offline 4, MCP E2E 18 (dev and packaged).
- Open-source repository files: MIT license, contribution guide, code of conduct,
  security policy, issue templates, CI workflow, link checker.

### Changed

- Test scripts now resolve the repository root from `import.meta.url` and use
  local devDependencies (Playwright, Electron) instead of machine-specific paths.
- Sample screenshot fixture replaced with a fully synthetic sample board (fictional
  print collection); replacement cover is a synthetic STARFALL print.

### Known limitations

- Not a full Photoshop: no PSD, layer masks, channels, paths, Camera Raw or
  generative fill.
- AI assistant calls editing tools only; it does not generate new imagery.
- MCP is stdio only; no HTTP/SSE transport.
- No autosave; closing a tab does not prompt to save.
- Windows build has not been verified on Windows hardware.
