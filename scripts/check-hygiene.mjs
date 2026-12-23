#!/usr/bin/env node
// Fail if a tracked text file contains a machine-specific home path or the old sample data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skipDirs = new Set(['.git', 'node_modules', 'dist', 'app/dist', 'app/shots', '.cache']);
const textExt = new Set(['.md', '.markdown', '.txt', '.js', '.mjs', '.cjs', '.json', '.html', '.css', '.yml', '.yaml', '.sh']);
const walk = (dir, out = []) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(root, path.join(dir, ent.name));
    if (ent.isDirectory()) { if (skipDirs.has(rel) || ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist' || ent.name === 'shots') continue; walk(path.join(dir, ent.name), out); }
    else if (textExt.has(path.extname(ent.name).toLowerCase())) out.push(path.join(dir, ent.name));
  }
  return out;
};
const patterns = [
  [/\/Users\/(?!me\b)[A-Za-z0-9_.-]+/, 'absolute /Users/ path'],
  [/\/home\/(?!user\b)[A-Za-z0-9_.-]+/, 'absolute /home/ path'],
  [/\/var\/folders\//, 'macOS temp path'],
  [/\/private\/var\//, 'private var path'],
  [/rdp-platform/, 'sibling machine path']
];
const hits = [];
for (const file of walk(root)) {
  if (file === path.join(root, 'scripts', 'check-hygiene.mjs')) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const [re, label] of patterns) {
    const m = text.match(re);
    if (m) hits.push(path.relative(root, file) + ': ' + label + ' (' + m[0].slice(0, 80) + ')');
  }
}
if (hits.length) {
  console.error('HYGIENE FAILED:');
  for (const h of [...new Set(hits)]) console.error('  ' + h);
  process.exit(1);
}
console.log('OK — no personal paths or old sample data found.');
