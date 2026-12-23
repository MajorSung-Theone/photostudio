# Contributing to PhotoStudio

Thanks for helping! PhotoStudio is a small, local-first Electron app. Bug reports,
docs fixes, test coverage, MCP client adapters and platform verification are all welcome.

## Quick start

```bash
cd app
npm ci
npm start          # launches the app
npm run build      # syntax checks (node --check) for all JS
```

Node.js ≥22.12 is required (developed on Node 24). Playwright is a devDependency and
drives the Electron app — no browser download is needed.

If `node_modules/electron/dist` is missing after `npm ci`, run
`node node_modules/electron/install.js` (set `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/` if GitHub is blocked).

## Tests

From the repository root:

```bash
node tests/e2e_photostudio.mjs   # 39 checks, no model
node tests/e2e_mcp.mjs           # 18 checks, no model
node tests/e2e_ai_offline.mjs    # 4 checks, no model

# needs a local Magpie gateway at 127.0.0.1:3425
node tests/e2e_ai.mjs            # 28 checks
node tests/e2e_ai_upload.mjs     # 16 checks

# in-app selftest (real Electron window)
cd app && npm run selftest
```

The AI tests need the local Magpie gateway (default `http://127.0.0.1:3425/v1`,
Bearer `magpie`). The rest are deterministic and need no model or network.

If you add a new feature, please cover it in `app/js/selftest.js` or a matching
`tests/e2e_*.mjs` and keep the JSON result shape consistent.

## Architecture notes

- `app/main.js` — main process: window, IPC, file dialogs, `--mcp` mode.
- `app/preload.js` — the only bridge: `window.photoStudio`.
- `app/index.html` + `app/styles.css` — UI. Renderer has `contextIsolation`,
  `sandbox`, `nodeIntegration:false` and CSP `connect-src 'none'`.
- `app/js/engine.js` — pure canvas engine: layers, selection, adjustments, history.
- `app/js/app.js` — UI state, 15 AI tool handlers, MCP bridge (`window.PhotoStudioMcp`).
- `app/ai-harness.js` — OpenAI Agents SDK harness (streaming, approval, compaction).
- `app/mcp-server.js` — newline-delimited JSON-RPC over stdio; calls the same renderer tools.

### Adding a tool

1. Add a definition to `AI_TOOLS` and a handler to `AI_TOOL_HANDLERS` in `app/js/app.js`.
2. The MCP bridge derives `photo_<name>` definitions from `AI_TOOLS` (minus the
   three special replacement tools that need a file path).
3. If the tool needs a local image path, follow the pattern of
   `photo_replace_red_boxes_with_image` in `app/mcp-server.js`.
4. Add a selftest or E2E check and update `MCP.md` if it becomes an MCP tool.

Please keep new features local-first. No network requests in the renderer, no CDN,
no telemetry, no new runtime dependencies without discussion.

## Pull requests

- Keep PRs small and focused; describe the user-visible change and test evidence.
- Run `npm run build` and at least the relevant E2E/selftest before opening.
- Do not commit real screenshots or customer data. Test fixtures must be synthetic or
  fully synthetic (the current sample board and STARFALL replacement cover contain no real data).
- Do not add Adobe code, icons, fonts, screenshots or other assets with unclear licensing.
- By contributing you agree your contribution is licensed under the project's MIT license.

## Reporting bugs

Use the issue templates. For security issues do **not** open a public issue; see
[SECURITY.md](SECURITY.md).

## Code of Conduct

Participation is governed by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
