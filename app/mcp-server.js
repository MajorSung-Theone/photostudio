'use strict';

/*
 * PhotoStudio MCP server — stdio transport.
 *
 * Doubao Agent (豆包工作 → 本地电脑 → 自定义连接器 / 本地命令 stdio) or any
 * MCP client can launch:
 *     PhotoStudio.exe --mcp        (Windows)
 *     PhotoStudio.app/.../PhotoStudio --mcp   (macOS)
 *
 * The MCP process opens a hidden PhotoStudio window and drives the same
 * renderer engine that the in-app Agent uses. All model-free: the external
 * agent is the planner; this server only exposes the tools.
 */

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const PROTOCOL_VERSION = '2025-06-18';
const SERVER_INFO = { name: 'photostudio', version: '1.0.0' };
const MAX_IMAGE_BYTES = 100 * 1024 * 1024;

const INSTRUCTIONS = [
  'PhotoStudio 本地图像编辑器 MCP 服务。图片的打开、查看、修改和导出都在本机完成。',
  '常用流程：photo_open_image 打开绝对路径图片 → photo_get_document_state / photo_get_preview 查看 → 调用修改工具（例如 photo_find_red_boxes → photo_replace_red_boxes_with_image；图片替换工具的 image_path 是本地图片的绝对路径）→ photo_export_image 导出到新的绝对路径（不要默认覆盖原图）。',
  '所有坐标是文档像素（左上角 0,0）。红框换图请直接把 image_path 传给 photo_replace_red_boxes_with_image；它同时支持 fit: cover/contain/stretch、remove_boxes、indexes。',
  '每次编辑后可用 photo_get_preview 看效果，photo_undo 可撤销一步。PhotoStudio 窗口默认隐藏，无需用户手动操作界面。'
].join('\n');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function resolveUserPath(raw) {
  let s = String(raw == null ? '' : raw).trim();
  if (!s) throw new Error('缺少文件路径。');
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1);
  if (s === '~') s = os.homedir();
  else if (s.startsWith('~/') || s.startsWith('~\\')) s = path.join(os.homedir(), s.slice(2));
  return path.resolve(s);
}

function mimeForFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.bmp') return 'image/bmp';
  return null;
}

async function fileToDataUrl(filePath) {
  const st = await fsp.stat(filePath);
  if (!st.isFile()) throw new Error('不是文件：' + filePath);
  if (st.size > MAX_IMAGE_BYTES) throw new Error('图片超过 100 MB 上限：' + filePath);
  const mime = mimeForFile(filePath);
  if (!mime) throw new Error('不支持的图片类型（仅支持 PNG/JPG/JPEG/WebP/GIF/BMP）：' + filePath);
  const buf = await fsp.readFile(filePath);
  return { dataUrl: 'data:' + mime + ';base64,' + buf.toString('base64'), size: st.size, mime };
}

function dataUrlToBuffer(dataUrl) {
  const m = String(dataUrl || '').match(/^data:([^;,]+)?(?:;[^,]*)?;base64,(.*)$/s);
  if (!m) throw new Error('无效的 data URL。');
  return { mime: m[1] || 'application/octet-stream', buf: Buffer.from(m[2], 'base64') };
}

async function writeDataUrl(target, dataUrl) {
  const parsed = dataUrlToBuffer(dataUrl);
  await fsp.mkdir(path.dirname(target), { recursive: true });
  await fsp.writeFile(target, parsed.buf);
  return { bytes: parsed.buf.length, mime: parsed.mime };
}

function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function startMcpServer(options) {
  const app = options.app;
  const win = options.window;
  const execute = (expr) => win.webContents.executeJavaScript(expr, true);
  let readyPromise = null;
  let toolsPromise = null;
  let buffer = '';
  let queue = Promise.resolve();
  let stdinEnded = false;

  function send(obj) {
    try { process.stdout.write(JSON.stringify(obj) + '\n'); } catch (_) { /* client closed */ }
  }
  function sendResult(id, result) { send({ jsonrpc: '2.0', id, result }); }
  function sendError(id, code, message, data) {
    const error = { code, message };
    if (data !== undefined) error.data = data;
    send({ jsonrpc: '2.0', id: (id === undefined ? null : id), error });
  }

  async function waitForRenderer() {
    const start = Date.now();
    while (Date.now() - start < 60000) {
      if (!win || win.isDestroyed()) throw new Error('PhotoStudio 窗口已关闭。');
      try {
        const ok = await execute('Boolean(window.__photoStudioReady && window.PhotoStudioMcp)');
        if (ok) return true;
      } catch (_) { /* not loaded yet */ }
      await sleep(100);
    }
    throw new Error('PhotoStudio renderer 未在 60 秒内就绪。');
  }

  function ensureReady() {
    if (!readyPromise) {
      readyPromise = (async () => {
        await waitForRenderer();
        await execute('window.PhotoStudioMcp.resetWorkspace()');
        return true;
      })();
    }
    return readyPromise;
  }

  function getTools() {
    if (!toolsPromise) {
      toolsPromise = ensureReady().then(() => execute('window.PhotoStudioMcp.listTools()'));
    }
    return toolsPromise;
  }

  async function callTool(name, args) {
    await ensureReady();
    args = isObj(args) ? args : {};
    name = String(name || '');

    if (name === 'photo_open_image') {
      const p = resolveUserPath(args.path);
      const st = await fsp.stat(p).catch(() => null);
      if (!st || !st.isFile()) return { ok: false, error: '找不到图片文件：' + p };
      const ext = path.extname(p).toLowerCase();
      if (ext === '.pstudio') {
        let json;
        try { json = JSON.parse(await fsp.readFile(p, 'utf8')); } catch (err) { return { ok: false, error: '无法解析 .pstudio 项目：' + (err && err.message || err) }; }
        return await execute('window.PhotoStudioMcp.openProjectData(' + JSON.stringify({ json, filePath: p, name: path.basename(p) }) + ')');
      }
      const img = await fileToDataUrl(p);
      return await execute('window.PhotoStudioMcp.openImage(' + JSON.stringify({ dataUrl: img.dataUrl, name: path.basename(p), filePath: p }) + ')');
    }

    if (name === 'photo_export_image') {
      const target = resolveUserPath(args.path);
      let fmt = String(args.format || '').toLowerCase();
      if (fmt === 'jpg') fmt = 'jpeg';
      if (!fmt) fmt = ['.jpg', '.jpeg'].includes(path.extname(target).toLowerCase()) ? 'jpeg' : 'png';
      if (fmt !== 'png' && fmt !== 'jpeg') return { ok: false, error: 'format 只能是 png 或 jpeg。' };
      let out = target;
      if (!path.extname(out)) out += fmt === 'jpeg' ? '.jpg' : '.png';
      const data = await execute('window.PhotoStudioMcp.exportData(' + JSON.stringify(fmt) + ')');
      if (!data || data.ok === false) return data || { ok: false, error: '无法生成导出图片。' };
      const written = await writeDataUrl(out, data.dataUrl);
      return { ok: true, path: out, format: fmt, bytes: written.bytes, width: data.width, height: data.height };
    }

    if (name === 'photo_get_preview') {
      const res = await execute('window.PhotoStudioMcp.preview()');
      if (!res || res.ok === false) return res || { ok: false, error: '无法生成预览。' };
      const m = String(res.dataUrl || '').match(/^data:([^;,]+);base64,(.*)$/s);
      if (!m) return { ok: false, error: '预览数据无效。' };
      const ext = m[1].includes('png') ? 'png' : 'jpg';
      const previewPath = path.join(os.tmpdir(), 'photostudio-mcp-preview-' + process.pid + '.' + ext);
      try { await fsp.writeFile(previewPath, Buffer.from(m[2], 'base64')); } catch (_) { /* best effort */ }
      const meta = { ok: true, mimeType: m[1], preview_path: previewPath, width: res.width, height: res.height, note: '预览图已作为 MCP image content 附上；也可用 preview_path 查看。' };
      return { __mcpContent: [
        { type: 'text', text: JSON.stringify(meta) },
        { type: 'image', data: m[2], mimeType: m[1] }
      ] };
    }

    if (name === 'photo_replace_region_with_image' || name === 'photo_replace_red_boxes_with_image') {
      if (!args.image_path) return { ok: false, error: '缺少 image_path（要放入的本地图片的绝对路径）。' };
      const p = resolveUserPath(args.image_path);
      const img = await fileToDataUrl(p);
      const payload = Object.assign({}, args, {
        _imageDataUrl: img.dataUrl,
        _imageName: path.basename(p),
        _imagePath: p
      });
      delete payload.image_path;
      return await execute('window.PhotoStudioMcp.call(' + JSON.stringify(name) + ',' + JSON.stringify(payload) + ')');
    }

    return await execute('window.PhotoStudioMcp.call(' + JSON.stringify(name) + ',' + JSON.stringify(args) + ')');
  }

  async function callToolContent(name, args) {
    try {
      const result = await callTool(name, args);
      if (result && result.__mcpContent) return { content: result.__mcpContent, isError: false };
      const ok = result && result.ok !== false;
      return { content: [{ type: 'text', text: JSON.stringify(result) }], isError: !ok };
    } catch (err) {
      const msg = (err && err.message) ? err.message : String(err);
      return { content: [{ type: 'text', text: JSON.stringify({ ok: false, error: msg }) }], isError: true };
    }
  }

  async function handleMessage(msg) {
    if (!isObj(msg)) return;
    const hasId = Object.prototype.hasOwnProperty.call(msg, 'id');
    const id = msg.id;
    const method = String(msg.method || '');
    const params = isObj(msg.params) ? msg.params : {};

    if (!method) {
      if (hasId) sendError(id, -32600, 'Invalid Request');
      return;
    }
    if (method.startsWith('notifications/')) return;

    try {
      if (method === 'initialize') {
        sendResult(id, {
          protocolVersion: typeof params.protocolVersion === 'string' && params.protocolVersion ? params.protocolVersion : PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions: INSTRUCTIONS
        });
        return;
      }
      if (method === 'ping') { sendResult(id, {}); return; }
      if (method === 'tools/list') { sendResult(id, { tools: await getTools() }); return; }
      if (method === 'tools/call') {
        if (!params.name) { sendError(id, -32602, 'Missing tool name'); return; }
        sendResult(id, await callToolContent(String(params.name), params.arguments || {}));
        return;
      }
      if (method === 'resources/list') { sendResult(id, { resources: [] }); return; }
      if (method === 'prompts/list') { sendResult(id, { prompts: [] }); return; }
      if (method === 'logging/setLevel') { sendResult(id, {}); return; }
      if (hasId) sendError(id, -32601, 'Method not found: ' + method);
    } catch (err) {
      if (hasId) sendError(id, -32603, (err && err.message) ? err.message : String(err));
    }
  }

  function enqueueLine(line) {
    let parsed;
    try { parsed = JSON.parse(line); }
    catch (err) { sendError(null, -32700, 'Parse error'); return; }
    if (Array.isArray(parsed)) {
      for (const item of parsed) queue = queue.then(() => handleMessage(item));
    } else {
      queue = queue.then(() => handleMessage(parsed));
    }
  }

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let i;
    while ((i = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, i).trim();
      buffer = buffer.slice(i + 1);
      if (line) enqueueLine(line);
    }
  });
  process.stdin.on('end', () => {
    stdinEnded = true;
    if (buffer.trim()) { enqueueLine(buffer.trim()); buffer = ''; }
    queue.finally(() => { try { app.quit(); } catch (_) {} });
  });
  process.stdin.on('error', () => { try { app.quit(); } catch (_) {} });
  process.stdout.on('error', () => {});
  process.stdin.resume();

  return { stop: () => { try { app.quit(); } catch (_) {} } };
}

module.exports = { startMcpServer };
