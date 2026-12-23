# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.0.x | ✅ |

## Reporting a vulnerability

Please **do not open a public issue** for a security vulnerability. Use GitHub's
private vulnerability reporting: **Security → Report a vulnerability** in the
repository. If that is unavailable, contact the maintainers through the
repository's contact details.

Include steps to reproduce, affected version/platform, and the impact you
believe the issue has. We will acknowledge and coordinate a fix before public
disclosure where possible.

## Scope and threat model

PhotoStudio is a local Electron app with three attack surfaces worth knowing:

1. **Renderer / IPC.** The renderer runs with `contextIsolation`, `sandbox` and
   `nodeIntegration:false`; it reaches Node only through the preload bridge.
   CSP is `connect-src 'none'`. Issues that escape these boundaries are in scope.
2. **MCP server (`--mcp`).** A local stdio server that can open images, edit the
   canvas and export files to paths passed by the caller. It runs with the local
   user's permissions and is **not a sandbox**: do not point it at untrusted
   instructions or files you do not trust. Prompt injection through file content
   is a real concern for any agent tool; report unexpected privilege escalation
   or arbitrary code execution, not ordinary tool use on caller-supplied paths.
3. **AI assistant.** When the user sends a message, the app sends prompts,
   document summaries, a canvas JPEG (toggleable) and uploaded attachments to the
   local Magpie gateway at 127.0.0.1:3425. Magpie may route to a model provider.
   Prompt-injection reports should explain the concrete impact.

## Out of scope

- The app is not code-signed (ad-hoc on macOS; unsigned on Windows).
- The Windows build is a cross-build that has not been tested on Windows.
- Issues that require an attacker to already control the user's local files or
  shell.
- Denial of service from intentionally huge local images.

## Safe defaults

- Don't paste secrets or sensitive screenshots into the AI assistant or MCP tools.
- Review what the agent proposes before approving destructive tools
  (`delete_layer`, `crop_document`).
- Keep exports in a new file instead of overwriting the source image.
