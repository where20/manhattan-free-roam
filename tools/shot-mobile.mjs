// A screenshot of the site as a phone sees it: phone viewport, touch screen, mobile UA.
// Usage: node /tmp/shot-mobile.mjs <url> <out.png> [width] [height] [mode]
//   mode: portrait (default) | landscape
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, width = '390', height = '844', mode = 'portrait'] = process.argv.slice(2);
const w = Number(width), h = Number(height);
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

const chrome = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].find(existsSync);
const profile = await mkdtemp(join(tmpdir(), 'm-shot-'));
const browser = spawn(chrome, [
  '--headless=new', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', `--window-size=${w},${h}`, '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
try {
  let errors = '';
  const port = await new Promise((found, failed) => {
    const timer = setTimeout(() => failed(new Error('Chrome did not start')), 30000);
    browser.stderr.on('data', (chunk) => {
      errors = (errors + chunk).slice(-1500);
      const m = errors.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) { clearTimeout(timer); found(Number(m[1])); }
    });
  });
  let page = null;
  for (let i = 0; i < 50 && !page; i++) {
    const list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json(), () => []);
    page = list.find((t) => t.type === 'page');
    if (!page) await new Promise((r) => setTimeout(r, 200));
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((open, failed) => { socket.onopen = open; socket.onerror = () => failed(new Error('no page')); });
  const waiting = new Map();
  let serial = 0;
  socket.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    const entry = waiting.get(msg.id);
    if (!entry) return;
    waiting.delete(msg.id);
    if (msg.error) entry.failed(new Error(msg.error.message));
    else entry.done(msg.result);
  };
  const send = (method, params = {}) => new Promise((done, failed) => {
    const id = ++serial;
    waiting.set(id, { done, failed });
    socket.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true, screenWidth: w, screenHeight: h });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone', acceptTouchEvents: true });
  await send('Page.navigate', { url });
  for (let i = 0; i < 240; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const state = await send('Runtime.evaluate', { expression: '!!window.__game', returnByValue: true });
    if (state.result?.value) break;
  }
  await new Promise((r) => setTimeout(r, 2500));

  // what the phone itself thinks it is: this is what decides whether the touch layer shows up
  const probe = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      touchPoints: navigator.maxTouchPoints,
      coarse: matchMedia('(pointer: coarse)').matches,
      touchClass: document.body.classList.contains('touch'),
      layerShown: !document.getElementById('touch').hidden,
      buttons: document.querySelectorAll('#pad button').length,
      innerWidth: innerWidth, innerHeight: innerHeight, dpr: devicePixelRatio,
    })`,
    returnByValue: true,
  });
  console.log('probe:', probe.result?.value);

  // tap the city to start, the way a finger would
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: h / 2 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await new Promise((r) => setTimeout(r, 2000));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(out, Buffer.from(shot.data, 'base64'));
  console.log(out);
  socket.close();
} finally {
  browser.kill();
  await new Promise((done) => (browser.exitCode === null ? browser.once('exit', done) : done()));
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
