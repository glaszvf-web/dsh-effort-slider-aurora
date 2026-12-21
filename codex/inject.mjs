#!/usr/bin/env node
/**
 * Codex Effort Slider Skin — zero-dependency CDP injector.
 *
 * Requires the desktop app to run with a DevTools port, e.g.
 *   ChatGPT.exe --remote-debugging-port=9341
 * and Node.js 22+ (built-in fetch + WebSocket).
 *
 * Usage:
 *   node inject.mjs                  inject effort-slider.css
 *   node inject.mjs --port 9341
 *   node inject.mjs --css my.css
 *   node inject.mjs --id my-style-id
 *   node inject.mjs --status
 *   node inject.mjs --remove
 *   node inject.mjs --wait 10        wait up to 10s for the port
 *   node inject.mjs --json           machine-readable output
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CSS = path.join(HERE, 'effort-slider.css');
const DEFAULT_ID = 'codex-effort-slider';

function parseArgs(argv) {
  const opts = {
    port: Number(process.env.CODEX_CDP_PORT || 9341),
    css: DEFAULT_CSS,
    id: DEFAULT_ID,
    remove: false,
    status: false,
    json: false,
    wait: 0,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') opts.port = Number(argv[++i]);
    else if (a === '--css') opts.css = path.resolve(argv[++i]);
    else if (a === '--id') opts.id = String(argv[++i]);
    else if (a === '--wait') opts.wait = Number(argv[++i]);
    else if (a === '--remove') opts.remove = true;
    else if (a === '--status') opts.status = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error('unknown argument: ' + a);
  }
  if (!Number.isFinite(opts.port) || opts.port <= 0) throw new Error('invalid --port');
  return opts;
}

const HELP = `Codex Effort Slider Skin injector

  node inject.mjs [options]

  --port <n>     CDP port (default 9341, or env CODEX_CDP_PORT)
  --css <file>   stylesheet to inject (default ./effort-slider.css)
  --id <name>    style element id (default codex-effort-slider)
  --status       show whether the style is present and the popup is open
  --remove       remove the injected style
  --wait <sec>   retry until the CDP port answers (default 0)
  --json         print JSON
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function listPages(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`);
  if (!res.ok) throw new Error(`CDP HTTP ${res.status}`);
  const list = await res.json();
  return list.filter((t) => t && t.type === 'page' && t.webSocketDebuggerUrl);
}

function pickMain(pages) {
  const skip = (t) => /avatar-overlay|detached/i.test(t.url || '');
  return (
    pages.find((t) => /^app:\/\/-\/index\.html/i.test(t.url || '') && !skip(t)) ||
    pages.find((t) => /^app:/i.test(t.url || '') && !skip(t)) ||
    null
  );
}

function evaluate(wsUrl, expression, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => {
      try { ws.close(); } catch {}
      reject(new Error('CDP evaluate timed out'));
    }, timeoutMs);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true, awaitPromise: true },
      }));
    });
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (msg.id !== 1) return;
      clearTimeout(timer);
      try { ws.close(); } catch {}
      if (msg.result?.exceptionDetails) {
        reject(new Error('page error: ' + JSON.stringify(msg.result.exceptionDetails).slice(0, 300)));
      } else {
        resolve(msg.result?.result?.value);
      }
    });
    ws.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('cannot connect to CDP port'));
    });
  });
}

async function waitForPages(port, seconds) {
  const deadline = Date.now() + seconds * 1000;
  let lastErr;
  for (;;) {
    try {
      const pages = await listPages(port);
      if (pages.length) return pages;
      lastErr = new Error('no page targets yet');
    } catch (e) {
      lastErr = e;
    }
    if (Date.now() >= deadline) throw lastErr || new Error('CDP port not ready');
    await sleep(500);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(HELP); return; }

  let pages;
  try {
    pages = opts.wait > 0 ? await waitForPages(opts.port, opts.wait) : await listPages(opts.port);
  } catch (e) {
    throw new Error(
      `CDP port ${opts.port} is not reachable (${e.message}). ` +
      'Is the desktop app running with --remote-debugging-port?'
    );
  }
  const page = pickMain(pages);
  if (!page) throw new Error('no app page target found on port ' + opts.port);

  let expression;
  if (opts.remove) {
    expression = `(() => {
      const el = document.getElementById(${JSON.stringify(opts.id)});
      if (el) { el.remove(); return JSON.stringify({ ok: true, removed: true }); }
      return JSON.stringify({ ok: true, removed: false });
    })()`;
  } else if (opts.status) {
    expression = `(() => {
      const ID = ${JSON.stringify(opts.id)};
      const el = document.getElementById(ID);
      const slider = document.querySelector('[data-model-picker-power-slider]');
      const thumb = slider ? slider.querySelector('[aria-valuenow]') : null;
      return JSON.stringify({
        ok: true,
        hasStyle: !!el,
        styleLength: el ? el.textContent.length : 0,
        popupOpen: !!slider,
        level: thumb ? Number(thumb.getAttribute('aria-valuenow')) : null,
        max: thumb ? Number(thumb.getAttribute('aria-valuemax')) : null,
      });
    })()`;
  } else {
    if (!fs.existsSync(opts.css)) throw new Error('stylesheet not found: ' + opts.css);
    const css = fs.readFileSync(opts.css, 'utf8');
    expression = `(() => {
      const ID = ${JSON.stringify(opts.id)};
      let el = document.getElementById(ID);
      const existed = !!el;
      if (!el) {
        el = document.createElement('style');
        el.id = ID;
        (document.head || document.documentElement).appendChild(el);
      }
      el.textContent = ${JSON.stringify(css)};
      return JSON.stringify({ ok: true, created: !existed, id: ID, styleLength: el.textContent.length });
    })()`;
  }

  const raw = await evaluate(page.webSocketDebuggerUrl, expression);
  const result = JSON.parse(raw);
  if (opts.json) {
    console.log(JSON.stringify({ ...result, port: opts.port, page: page.url }, null, 2));
    return;
  }
  if (opts.remove) {
    console.log(result.removed ? 'removed style ' + opts.id : 'style was not present: ' + opts.id);
  } else if (opts.status) {
    console.log(result.hasStyle ? `style present (${result.styleLength} chars)` : 'style not injected');
    console.log(result.popupOpen ? `slider popup open: level ${result.level}/${result.max}` : 'slider popup is closed');
  } else {
    console.log(
      (result.created ? 'injected' : 'updated') + ' style #' + result.id + ' · ' + result.styleLength + ' chars'
    );
  }
}

main().catch((e) => {
  console.error('error:', e.message);
  process.exit(1);
});
