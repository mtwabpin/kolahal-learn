#!/usr/bin/env node
// Makes the film of a lesson (site/film) into a video: 1080 by 1920, H.264, without sound, and its words as subtitles.
//
//   node tools/video.mjs chemistry/atoms/build-an-atom --out videos     one lesson. Also a chapter: chemistry/atoms
//   --theme light       the light colors. Without it, dark
//   --speed 1.25        faster or slower
//   --line "…"          a line of your own at the end, with the lesson's title
//   --scenes question,task-1,answer,keep    only these
//   --clean             the drawing alone, without words
//   --fps 30            pictures in a second
//   --browsers 2        with less memory: 3 without it, about 1.5 GB together
//   --check             no video: tries the film of every lesson, or of those named, and says what is wrong
//   --page              no video: shows the film page at an address of this computer, until it is ended
//
// Needs Chrome or Chromium, and ffmpeg. Each picture is one step of the film's own clock, so the same lesson always gives the same video.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { browser } from './chrome.mjs';
import { ROOT, lessons, solid } from './data.mjs';
import { help } from './help.mjs';
import { SAFE, SIZE, srt } from '../site/film/plan.js';

const args = process.argv.slice(2), WITH = ['--out', '--theme', '--speed', '--line', '--scenes', '--fps', '--port', '--browsers'];
help(import.meta.url, args.filter((_, i) => !WITH.includes(args[i - 1])), [...WITH, '--clean', '--check', '--page']);
const flag = (f) => args.includes(`--${f}`), value = (f, or) => { const i = args.indexOf(`--${f}`); return i < 0 ? or : args[i + 1]; };
const wanted = args.filter((a, i) => !a.startsWith('--') && !WITH.includes(args[i - 1])).map((a) => a.replace(/\/$/, ''));

// ---- The files, with the names that the website has (tools/README.md), but as they are now: it needn't be made first ----

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
/** A lesson whose drawing isn't written yet is left out. */
const there = ({ lesson }) => existsSync(join(ROOT, 'lessons', `${lesson.move?.visual}.js`));
const server = createServer((ask, answer) => {
  let path = normalize(decodeURIComponent(new URL(ask.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  const file = () => {
    if (path === '/data/lessons.json') return JSON.stringify(lessons().filter(there).map(({ key, course, chapter, lesson }) => ({ key, id: lesson.id, title: lesson.title, subject: course.title, chapter: chapter.title })));
    if (path.startsWith('/data/')) {
      const { lesson } = lessons().find(({ key }) => path === `/data/${key}.json`);
      return JSON.stringify({ ...lesson, files: ['lessons/kit.js', ...(lesson.young ? ['lessons/young.js'] : []), ...(solid(lesson) ? ['lessons/solid.js'] : []), `lessons/${lesson.move.visual}.js`] });
    }
    // A drawing is in a function of its own, as on the website, so that its names don't meet those of the page.
    if (/^\/lessons\/(?!(kit|solid|young)\.)[\w-]+\.js$/.test(path)) return `(() => {\n${readFileSync(join(ROOT, path), 'utf8')}\n})();\n`;
    return readFileSync(join(ROOT, path === '/film/kit.css' ? 'lessons/kit.css' : path.startsWith('/lessons/') ? path : join('site', path)));
  };
  try {
    const body = file();
    answer.writeHead(200, { 'content-type': `${TYPES[extname(path)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
  } catch { answer.writeHead(404).end(); }
});
server.listen(Number(value('port', flag('page') ? 8090 : 0)), '127.0.0.1');
await once(server, 'listening');
const HOME = `http://127.0.0.1:${server.address().port}/film/`;
if (flag('page')) { console.log(`${HOME}#${wanted[0] ?? ''}`); await new Promise(() => {}); }

const list = lessons().filter(there).filter(({ key }) => (!wanted.length ? flag('check') : wanted.some((w) => key === w || key.startsWith(`${w}/`))));
if (!list.length) { console.log(wanted.length ? `No lesson at ${wanted.join(', ')}` : 'Which lesson? For example chemistry/atoms/build-an-atom'); process.exit(1); }
const options = { theme: value('theme', 'dark'), line: value('line', ''), clean: flag('clean'), scenes: value('scenes')?.split(',') ?? null };
const speed = Number(value('speed', 1)), fps = Number(value('fps', 30)), out = resolve(value('out', 'videos'));

// More than one browser at a time: each goes through the whole film and takes every second or third of its pictures.
const pages = [];
const start = async (count) => { while (pages.length < count) pages.push(await browser({ calm: false })); };
/** Opens the film of a lesson, in a page of its own, and gives its plan. */
async function open(page, key, more = {}) {
  await page.send('Emulation.setDeviceMetricsOverride', { width: SIZE[0] / 2, height: SIZE[1] / 2, deviceScaleFactor: 2, mobile: false });
  await page.open(`${HOME}frame.html`);
  return page.js(`(async () => { const real = clock.real; await document.fonts.ready; const p = await film.open(${JSON.stringify(key)}, ${JSON.stringify({ ...options, ...more })});
    for (let i = 0; i < 3; i++) await new Promise((r) => real.frame(r)); await film.seek(0); await new Promise((r) => real.frame(r)); return p; })()`);
}

// ---- A video ----

const HELP = Number(value('browsers', 3)), AHEAD = 24;
async function video(key) {
  await start(HELP);
  const began = Date.now(), [plan] = await Promise.all(pages.map((page) => open(page, key))), name = join(out, key.split('/').at(-1)), count = Math.round(plan.seconds / speed * fps);
  mkdirSync(out, { recursive: true });
  const ffmpeg = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
    // A JPEG has other limits and another matrix than a video: without this the colors are a little off.
    '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=limited:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-tune', 'animation', '-threads', '4', '-fflags', '+bitexact', '-map_metadata', '-1', '-movflags', '+faststart', '-an', '-f', 'mp4', `${name}.part`], { stdio: ['pipe', 'inherit', 'inherit'] });
  let failed = null;
  const ended = new Promise((done) => { ffmpeg.on('exit', (code) => { if (code) failed = 'ffmpeg could not make the video'; done(); }); ffmpeg.on('error', () => { failed = 'ffmpeg is missing'; done(); }); });
  ffmpeg.stdin.on('error', () => {}); // said by the exit
  // The pictures come in any order and go on in the right one. No browser runs far ahead of the others.
  const ready = new Map();
  let sent = 0, taken = 0, wake = [];
  const change = () => { const all = wake; wake = []; for (const w of all) w(); };
  const until = async (so) => { while (!failed && !so()) await new Promise((r) => { wake.push(r); }); };
  ended.then(change);
  await Promise.all([...pages.map(async (page, p) => {
    let last = null, moved = true;
    for (let i = 0; i < count && !failed; i++) {
      moved = await page.js(`film.to(${i / fps * speed})`) || moved;
      if (i % pages.length !== p) continue;
      // The picture before is used again when nothing has moved.
      if (moved) { last = Buffer.from((await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true })).data, 'base64'); moved = false; taken++; }
      ready.set(i, last);
      change();
      await until(() => i < sent + AHEAD);
    }
  }), (async () => {
    while (sent < count && !failed) {
      await until(() => ready.has(sent));
      if (failed) break;
      const full = !ffmpeg.stdin.write(ready.get(sent));
      ready.delete(sent++);
      change();
      if (full) await Promise.race([once(ffmpeg.stdin, 'drain'), ended]);
    }
    ffmpeg.stdin.end();
  })()]);
  await ended;
  if (failed) { rmSync(`${name}.part`, { force: true }); throw new Error(failed); }
  renameSync(`${name}.part`, `${name}.mp4`);
  writeFileSync(`${name}.srt`, srt(plan, speed));
  const seconds = Math.round((Date.now() - began) / 1000), jumps = plan.how.flatMap((h, i) => (h === 'fade' || h === 'jump' ? [i + 1] : []));
  console.log(`${name}.mp4  ${(plan.seconds / speed).toFixed(1)} s, made in ${seconds} s (${taken} of ${count} pictures)${jumps.length ? `. No finger for task ${jumps.join(', ')}` : ''}`);
}

// ---- The check ----

/** What is wrong with the film of a lesson: a list of lines. */
async function look(page, key, plan) {
  const bad = [], [W, H] = SIZE, safe = [SAFE.left, SAFE.top, W - SAFE.right, H - SAFE.bottom];
  const need = (kind) => (/lead|ask|keep|title/.test(kind) ? 72 : 48);
  const times = [...new Set(plan.scenes.flatMap((s) => [...s.items.map((i) => (i.from + i.to) / 2), s.to - 0.3, ...(s.begin ? [(s.begin + s.solved) / 2, s.solved + 0.5] : [])]))].sort((a, b) => a - b);
  for (const t of times) {
    const { texts, box } = await page.js(`film.to(${t}).then(() => ({ texts: film.texts(), box: film.box() }))`), task = plan.scenes.some((s) => s.name.startsWith('task') && t >= s.from && t < s.to);
    const say = (x, what) => bad.push(`${t.toFixed(1)} s, "${x.text}" ${what}`);
    for (const x of texts) {
      const [l, u, r, b] = x.box;
      if (l < safe[0] - 1 || u < safe[1] - 1 || r > safe[2] + 1 || b > safe[3] + 1) say(x, `is outside the safe area: ${x.box}`);
      if (/\bt\b/.test(x.kind) && x.size < need(x.kind)) say(x, `is ${x.size} px, ${need(x.kind)} at least`);
      if (x.wide) say(x, 'is wider than its place');
      if (task && /caption|done|numbers|slider|stepper|choice|row/.test(x.kind) && u < box[3] - 1 && b > box[1] + 1 && r > box[0] && l < box[2]) say(x, 'is over the drawing');
    }
    if (task && (box[0] < safe[0] - 1 || box[1] < safe[1] - 1 || box[2] > safe[2] + 1 || box[3] > safe[3] + 1)) bad.push(`${t.toFixed(1)} s, the drawing is outside the safe area: ${box}`);
  }
  const gone = await page.js(`['card', 'text', 'muted', 'accent', 'good', 'warn', 'bad', 'info', 'link'].filter((n) => !getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim())`);
  if (gone.length) bad.push(`has no color for ${gone.join(', ')}: those things are black`);
  if (plan.size.wide < 300) bad.push(`the drawing is only ${Math.round(plan.size.wide * 2)} px wide`);
  if (plan.seconds > 60) bad.push(`takes ${Math.round(plan.seconds)} s`);
  return bad;
}
let wrong = 0;
try {
  const none = [];
  if (flag('check')) await start(1);
  for (const { key } of list) {
    if (!flag('check')) { await video(key); continue; }
    const [page] = pages;
    page.errors.length = 0;
    try {
      // First with all tasks, for what the finger can do, then as it is without a choice.
      const { how } = await open(page, key, { all: true }), plan = await open(page, key), bad = [...await look(page, key, plan), ...page.errors.map((e) => e.split('\n')[0])];
      console.log(`${bad.length ? 'BAD' : 'ok '} ${key}  ${plan.seconds.toFixed(0)} s  ${plan.how.join(' ')}${plan.tempo < 1 ? `  tempo ${plan.tempo.toFixed(2)}` : ''}`);
      const left = plan.how.flatMap((h, i) => (h === 'out' ? [i + 1] : []));
      if (left.length) console.log(`      leaves out task ${left.join(' and ')}, or it would be too long: shorter texts make room`);
      for (const line of [...new Set(bad)]) console.log(`      ${line}`);
      wrong += bad.length;
      how.forEach((h, i) => { if (h === 'fade' || h === 'jump') none.push(`${key}: task ${i + 1} (${list.find((l) => l.key === key).lesson.move.tasks[i].check})${h === 'jump' ? ', the finger gets only a part of the way' : ''}`); });
    } catch (e) { wrong++; console.log(`BAD ${key}\n      ${e.message.split('\n').slice(0, 3).join(' ')}`); }
  }
  if (none.length) console.log(`\nNo finger can show these. A film hook in the drawing would (site/film/README.md):\n${none.join('\n')}`);
} catch (e) { wrong++; console.log(e.message); } finally {
  for (const page of pages) await page.close();
  server.close();
  server.closeAllConnections();
}
process.exit(wrong ? 1 : 0);
