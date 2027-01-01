// The page around the film: what is chosen, playing, full screen, and saving. The film is in the frame (frame.js), with a clock of its own.
import { script, srt } from './plan.js';

const $ = (id) => document.getElementById(id), frame = $('frame'), body = document.body, picture = $('picture'), screen_ = $('screen');
const kept = (() => { try { return JSON.parse(localStorage.getItem('film')) ?? {}; } catch { return {}; } })();
const chosen = { theme: 'dark', speed: 1, line: '', ...kept, scenes: null, clean: false, hand: false };
const keep = () => { try { localStorage.setItem('film', JSON.stringify({ theme: chosen.theme, speed: chosen.speed, line: chosen.line })); } catch { /* not kept then */ } };
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const time = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const plain = (text) => text.replace(/\$[^$]*\$|\*\*|\[[a-f]:|\]/g, (m) => (m[0] === '$' ? m.slice(1, -1) : ''));

let film = null, plan = null, list = [], key = '', opening = 0, saving = false;
const note = (text = '') => { $('note').textContent = text; $('note').hidden = !text; };

// ---- The size ----

function size() {
  if (!film) return;
  const style = getComputedStyle(screen_), wide = screen_.clientWidth - 2 * parseFloat(style.paddingLeft), high = screen_.clientHeight - 2 * parseFloat(style.paddingTop), k = Math.min(wide / 540, high / 960);
  // To whole pixels of the screen, so that the edges are sharp in a recording.
  const w = Math.floor(540 * k * devicePixelRatio / 2) * 2 / devicePixelRatio;
  picture.style.width = `${w}px`;
  picture.style.height = `${w * 16 / 9}px`;
  frame.style.transform = `scale(${w / 540})`;
  film.scale(w / 540 * devicePixelRatio);
}
new ResizeObserver(size).observe(screen_);

// ---- The film ----

async function open() {
  const mine = ++opening, at = film.now;
  stop();
  note();
  try {
    size();
    const { theme, line, scenes, clean, hand } = chosen, same = plan?.key === key && !plan.hand;
    const next = await film.open(key, { theme, line: line.trim(), scenes, clean, hand });
    if (mine !== opening) return;
    plan = next;
    if (!hand && same && at) await film.seek(Math.min(at, plan.seconds));
  } catch (e) { if (mine === opening) { plan = null; note(e.message); } return; }
  body.style.setProperty('--film', chosen.theme === 'dark' ? '#191724' : '#faf4ed');
  document.title = `${plain(plan.title)}: video`;
  $('search').placeholder = plain(plan.title);
  $('back').href = `../${key}/`;
  for (const id of ['play', 'time', 'clock', 'parts', 'words', 'srt']) $(id).hidden = chosen.hand;
  $('save').hidden = $('save-help').hidden = !can || chosen.hand;
  scenes();
  show();
}
function scenes() {
  if (plan.hand) return;
  const all = plan.names.filter((n) => n !== 'end' && !(chosen.clean && !n.startsWith('task')));
  $('scenes').replaceChildren(...all.map((name) => {
    const s = plan.scenes.find((x) => x.name === name), row = Object.assign(document.createElement('div'), { className: 'scene' });
    const label = document.createElement('label'), box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: !!s }), jump = document.createElement('button'), words = NAMES[name] ?? `Task ${name.slice(5)}`;
    box.setAttribute('aria-label', words);
    box.onchange = () => {
      const on = all.filter((n) => (n === name ? box.checked : plan.scenes.some((x) => x.name === n)));
      if (!on.length) { box.checked = true; return; }
      chosen.scenes = on;
      open();
    };
    label.append(box);
    jump.append(words);
    if (s) { jump.append(Object.assign(document.createElement('span'), { textContent: time(s.from / chosen.speed) })); jump.onclick = () => go(s.from + 0.35); jump.dataset.from = s.from; jump.dataset.to = s.to; } else jump.disabled = true;
    row.append(label, jump);
    return row;
  }));
}
const NAMES = { question: 'Question', answer: 'Answer', name: 'What it shows', choose: 'Question', keep: 'To remember' };
/** Brings the time and the button up to date. */
function show() {
  if (!plan || plan.hand) return;
  const t = film.now;
  $('time').max = plan.seconds;
  $('time').value = t;
  $('time').setAttribute('aria-valuetext', time(t / chosen.speed));
  $('clock').textContent = time(t / chosen.speed);
  $('play').textContent = film.playing ? 'Pause' : 'Play';
  for (const b of $('scenes').querySelectorAll('[data-from]')) b.classList.toggle('now', t >= b.dataset.from && t < b.dataset.to);
}
const stop = () => { film.pause(); body.classList.remove('playing'); size(); };
let wanted = null, seeking = false;
/** Goes to a time. Only the last one that was asked for counts. */
async function go(t) {
  stop();
  wanted = t;
  if (seeking) return;
  seeking = true;
  try { while (wanted !== null) { const to = wanted; wanted = null; await film.seek(to); show(); } } finally { seeking = false; }
}
async function play() {
  if (!plan || plan.hand || film.playing) return;
  if (film.now >= plan.seconds - 0.05) await film.seek(0);
  body.classList.add('playing');
  size();
  const over = new Promise((done) => {
    film.play(chosen.speed, () => { show(); if (!film.playing) done(); });
  });
  show();
  await over;
  // On a phone the choices come back when it is over, but not in full screen.
  if (!whole()) body.classList.remove('playing');
  show();
}
const toggle = () => { if (film.playing) { stop(); show(); } else play(); };

// ---- Full screen ----

const whole = () => document.fullscreenElement === screen_ || body.classList.contains('whole');
let turn = 0;
async function full() {
  const mine = ++turn;
  stop();
  try { await screen_.requestFullscreen({ navigationUI: 'hide' }); } catch { body.classList.add('whole'); }
  size();
  if (chosen.hand) return;
  await film.seek(0);
  await sleep(1500);
  if (mine === turn && whole()) play();
}
function leave() {
  turn++;
  body.classList.remove('whole');
  if (document.fullscreenElement) document.exitFullscreen();
  if (!chosen.hand) { stop(); show(); }
  size();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(); else size(); });
// Beside the film, or on it when it is over.
screen_.addEventListener('click', (e) => { if (whole() && (e.target === screen_ || !film.playing)) leave(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && whole()) leave();
  if (e.key === ' ' && !/^(INPUT|BUTTON|A)$/.test(e.target.tagName) && !chosen.hand) { e.preventDefault(); toggle(); }
});

// ---- Saving ----

const can = 'CropTarget' in window && !!navigator.mediaDevices?.getDisplayMedia && 'MediaRecorder' in window && !matchMedia('(pointer: coarse)').matches;
function download(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const file = () => key.split('/').at(-1);
async function save() {
  if (saving || !plan) return;
  let stream;
  try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30, width: { ideal: 3840 }, height: { ideal: 2160 }, displaySurface: 'browser' }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }); } catch { return; }
  saving = true;
  const [track] = stream.getVideoTracks();
  let cut = false;
  track.addEventListener('ended', () => { cut = true; stop(); });
  try {
    if (!track.cropTo) throw new Error('This browser records only the whole tab');
    note('Recording. Leave this tab open and in front until it is over.');
    picture.style.borderRadius = '0';
    stop();
    await film.seek(0);
    $('safe').checked = false;
    film.safe(false);
    await track.cropTo(await CropTarget.fromElement(picture));
    const type = ['video/mp4;codecs=avc1.640033', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16e6 }), parts = [];
    recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const ended = new Promise((r) => { recorder.onstop = r; });
    await sleep(500);
    recorder.start(1000);
    await play();
    await sleep(400);
    if (recorder.state !== 'inactive') recorder.stop();
    await ended;
    if (cut) note('The recording was ended before the film was over.');
    else { download(new Blob(parts, { type: type.split(';')[0] }), `${file()}.${type.startsWith('video/mp4') ? 'mp4' : 'webm'}`); note('Saved in your downloads.'); }
  } catch (e) { note(`Not saved: ${e.message}. Choose this tab when the browser asks.`); } finally {
    for (const t of stream.getTracks()) t.stop();
    picture.style.borderRadius = '';
    saving = false;
  }
}

// ---- What can be chosen ----

for (const name of ['theme', 'speed']) {
  const all = [...$(name).children], mark = () => all.forEach((b) => { const on = b.dataset.value === String(chosen[name]); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  for (const b of all) b.onclick = () => {
    chosen[name] = name === 'speed' ? Number(b.dataset.value) : b.dataset.value;
    keep();
    mark();
    if (name === 'theme') open(); else { stop(); if (plan) { scenes(); show(); } }
  };
  mark();
}
$('line').value = chosen.line;
$('line').onchange = () => { chosen.line = $('line').value; keep(); if (chosen.scenes) chosen.scenes = chosen.scenes.filter((n) => n !== 'end'); open(); };
for (const name of ['clean', 'hand']) $(name).onchange = () => {
  chosen[name] = $(name).checked;
  const other = name === 'clean' ? 'hand' : 'clean';
  if (chosen[name] && chosen[other]) chosen[other] = $(other).checked = false;
  open();
};
$('safe').onchange = () => film.safe($('safe').checked);
$('play').onclick = toggle;
$('time').oninput = () => go(Number($('time').value));
$('full').onclick = full;
$('save').onclick = save;
$('words').onclick = async () => { try { await navigator.clipboard.writeText(script(plan, chosen.speed)); note('Copied.'); } catch { note(script(plan, chosen.speed)); } };
$('srt').onclick = () => download(new Blob([srt(plan, chosen.speed)], { type: 'text/plain' }), `${file()}.srt`);

function find() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? list.filter((l) => { const all = `${l.title} ${l.about ?? ''} ${l.subject} ${l.chapter} ${l.key}`.toLowerCase(); return words.every((w) => all.includes(w)); }) : list;
  $('found').hidden = false;
  $('found').replaceChildren(...(hits.length ? hits.slice(0, words.length ? 40 : 200).map((l) => {
    const b = document.createElement('button');
    b.append(plain(l.title), Object.assign(document.createElement('small'), { textContent: `${l.subject}, ${plain(l.chapter)}` }));
    b.onclick = () => { $('search').value = ''; $('found').hidden = true; location.hash = l.key; scrollTo(0, 0); };
    return b;
  }) : [Object.assign(document.createElement('p'), { className: 'small', textContent: 'No lesson found' })]));
}
$('search').oninput = $('search').onfocus = find;
document.addEventListener('pointerdown', (e) => { if (!$('found').contains(e.target) && e.target !== $('search')) $('found').hidden = true; });

function choose() {
  const next = decodeURIComponent(location.hash.slice(1)) || list[0]?.key;
  if (!next || next === key) return;
  key = next;
  chosen.scenes = null;
  open();
}
addEventListener('hashchange', choose);

const [answer] = await Promise.all([
  fetch('../data/lessons.json').then((r) => r.json()).catch(() => []),
  (async () => { while (!frame.contentWindow?.film) await sleep(20); })(),
]);
list = answer;
film = frame.contentWindow.film;
// A tap on the film pauses it and plays it.
frame.contentWindow.addEventListener('click', (e) => { if (!e.isTrusted || chosen.hand || saving) return; if (whole()) { if (!film.playing) leave(); } else toggle(); });
frame.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape' && whole()) leave(); });
if (list.length || location.hash) choose(); else note('There are no lessons here.');
