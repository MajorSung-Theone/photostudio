'use strict';

/* Some shells and launchers on this machine export ELECTRON_RUN_AS_NODE=1 globally.
   The Electron npm shim (node_modules/electron/cli.js) passes the whole environment on to
   the Electron binary, which would then start as plain Node instead of running the app
   (for example when something runs `electron app/ --screenshot out.png`).
   This postinstall step makes the shim drop that one variable for the child process.
   It is idempotent and silently does nothing if the shim is missing or already patched. */

const fs = require('node:fs');
const path = require('node:path');

const cliPath = path.join(__dirname, '..', 'node_modules', 'electron', 'cli.js');
if (!fs.existsSync(cliPath)) process.exit(0);

let src = fs.readFileSync(cliPath, 'utf8');
if (src.includes('PHOTOSTUDIO_STRIP_RUN_AS_NODE')) process.exit(0);

const needle = "const child = proc.spawn(electron, process.argv.slice(2), { stdio: 'inherit', windowsHide: false });";
if (!src.includes(needle)) process.exit(0);

const replacement = [
  '// PHOTOSTUDIO_STRIP_RUN_AS_NODE: never let a global ELECTRON_RUN_AS_NODE leak into the app process.',
  'const childEnv = Object.assign({}, process.env);',
  'delete childEnv.ELECTRON_RUN_AS_NODE;',
  "const child = proc.spawn(electron, process.argv.slice(2), { stdio: 'inherit', windowsHide: false, env: childEnv });"
].join('\n');

src = src.replace(needle, replacement);
fs.writeFileSync(cliPath, src);
process.stdout.write('PhotoStudio: patched electron shim to drop ELECTRON_RUN_AS_NODE for the app process.\n');
