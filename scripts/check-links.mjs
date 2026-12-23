#!/usr/bin/env node
// Check relative Markdown links and local HTML assets in the public repository.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skipDirs = new Set(['.git', 'node_modules', 'dist', 'app/dist', 'app/shots', '.cache']);
const walk = (dir, out = []) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(root, path.join(dir, ent.name));
    if (ent.isDirectory()) { if (skipDirs.has(rel) || ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist' || ent.name === 'shots') continue; walk(path.join(dir, ent.name), out); }
    else out.push(path.join(dir, ent.name));
  }
  return out;
};

const mdFiles = walk(root).filter((f) => f.endsWith('.md'));
const missing = [];
let checked = 0;
const mdLinkRe = /!?\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+["'][^"']*["'])?\s*\)/g;
for (const file of mdFiles) {
  const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  let m;
  while ((m = mdLinkRe.exec(text))) {
    const target = (m[1] || m[2] || '').trim();
    if (!target || target.startsWith('#') || /^[a-z]+:/i.test(target)) continue;
    const rel = target.split('#')[0];
    if (!rel) continue;
    checked++;
    const resolved = path.resolve(path.dirname(file), decodeURIComponent(rel));
    if (!fs.existsSync(resolved)) missing.push(path.relative(root, file) + ' → ' + target);
  }
}

// Local images and links inside the standalone HTML manual.
const htmlFiles = walk(root).filter((f) => f.endsWith('.html'));
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const attrRe = /(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(html))) {
    const target = m[1].trim();
    if (!target || target.startsWith('#') || /^[a-z]+:/i.test(target)) continue;
    const rel = target.split('#')[0];
    if (!rel) continue;
    checked++;
    if (!fs.existsSync(path.resolve(path.dirname(file), decodeURIComponent(rel)))) missing.push(path.relative(root, file) + ' → ' + target);
  }
}

console.log('checked ' + checked + ' local links across ' + mdFiles.length + ' Markdown files and ' + htmlFiles.length + ' HTML files');
if (missing.length) {
  console.error('MISSING LINKS (' + missing.length + '):');
  for (const m of missing) console.error('  ' + m);
  process.exit(1);
}
console.log('OK — all local links resolve.');
