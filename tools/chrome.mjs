// A browser without a window, drawn by the processor, for the checks and pictures. Needs Chrome or Chromium: $CHROME, or one of the usual names.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const found = () => {
  if (process.env.CHROME) return process.env.CHROME;
  for (const name of ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser']) {
    try { return execFileSync('which', [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* the next one */ }
  }
  throw new Error('No Chrome or Chromium. Set CHROME to its path');
};

/** Opens a browser and gives a page. calm: as if the person had animations off, so that pictures are always the same. Gives { send, js, open, errors, picture, close }. */
export async function browser({ calm = true } = {}) {
  // Its own folder for temporary files too: it leaves some behind, which go with the folder.
  const dir = mkdtempSync(join(tmpdir(), 'learn-'));
  // Without a graphics card, painting through an emulated one (SwiftShader) took most of the time. Pages are painted directly; only WebGL needs it.
  const process_ = spawn(found(), ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-compositing', '--disable-gpu-rasterization', '--no-first-run', '--hide-scrollbars', '--disable-extensions',
    '--disable-background-networking', '--disable-component-update', '--allow-file-access-from-files', '--touch-events=enabled', ...(calm ? ['--force-prefers-reduced-motion'] : []), `--user-data-dir=${dir}`, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, TMPDIR: dir } });
  // Its window-less browser goes with the script, also when a time limit or Ctrl+C ends that.
  const gone = () => { try { process_.kill('SIGKILL'); rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch { /* it is gone */ } };
  process.once('exit', gone);
  for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.once(signal, () => process.exit(1));
  const port = await new Promise((good, bad) => {
    let text = '';
    process_.stderr.on('data', (d) => { text += d; const m = /127\.0\.0\.1:(\d+)/.exec(text); if (m) good(m[1]); });
    process_.on('exit', () => bad(new Error('The browser ended')));
  });
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === 'page');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => { socket.onopen = r; });
  let n = 0;
  const waiting = new Map(), errors = [];
  let loaded = () => {};
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    else if (m.method === 'Page.loadEventFired') loaded();
  };
  const send = (method, params = {}) => new Promise((good, bad) => {
    waiting.set(++n, (m) => (m.error ? bad(new Error(`${method}: ${m.error.message}`)) : good(m.result)));
    socket.send(JSON.stringify({ id: n, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  return {
    send, errors,
    async js(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async open(url) {
      const done = new Promise((r) => { loaded = r; });
      await send('Page.navigate', { url });
      await done;
    },
    async size(width, height, scale = 2) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: true });
      await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    },
    async picture(clip) { return Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}) })).data, 'base64'); },
    async close() {
      process_.removeAllListeners('exit');
      const over = new Promise((r) => process_.once('exit', r));
      process_.kill();
      await Promise.race([over, new Promise((r) => setTimeout(r, 2000))]);
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    },
  };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
