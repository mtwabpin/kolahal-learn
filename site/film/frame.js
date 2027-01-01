// The film of a lesson: made from its data and its drawing, with nothing written for it. plan.js says when, this shows it.
// window.film is what the page (film.js) and the tool (tools/video.mjs) use: open(), then to(seconds) for each picture, or play().
import { SAFE, SIZE, flat, pieces, plan, lessonFrom, sceneNames } from './plan.js';

/** A film that is longer leaves out a task, if the person hasn't chosen the scenes. */
const MOST = 47;
const HALF = SIZE[0] / 540, WIDE = (SIZE[0] - SAFE.left - SAFE.right) / HALF, HIGH = (SIZE[1] - SAFE.top - SAFE.bottom) / HALF;
// The website's colors (site/colors.mjs). The drawing has no card around it here, so the page's color is the card's.
const THEMES = {
  dark: { card: '#191724', text: '#e0def4', muted: '#a5a1bd', accent: '#ebbcba', 'on-accent': '#191724', tile: '#ffffff14', line: '#403d52', good: '#9ccfa0', warn: '#f6c177', bad: '#f084a2', info: '#9ccfd8', link: '#c4a7e7' },
  light: { card: '#faf4ed', text: '#575279', muted: '#6a6685', accent: '#a5536b', 'on-accent': '#fffaf3', tile: '#57527914', line: '#dfdad9', good: '#4c6e54', warn: '#8a5408', bad: '#b4375c', info: '#30687f', link: '#7a5f9a' },
};
const root = document.getElementById('lesson'), finger = document.getElementById('finger'), style = document.documentElement.style;
// A stylesheet, as in Kolahal: the lesson (readable() in kit.js) puts colors that can't be read right on :root's own style, and takes them away again.
const theme = document.head.appendChild(document.createElement('style'));
for (const [name, value] of [['left', SAFE.left / HALF], ['top', SAFE.top / HALF], ['end', SAFE.right / HALF], ['foot', SAFE.bottom / HALF], ['wide', WIDE], ['high', HIGH]]) style.setProperty(`--${name}`, `${value}px`);

const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
const soft = (p) => { const q = limit(p, 0, 1); return q * q * (3 - 2 * q); };
const mix = (a, b, p) => a + (b - a) * p;
/** Lets everything that waits for a promise go on: a film of a lesson's own takes its next step so. */
const settle = async () => { for (let i = 0; i < 25; i++) await null; };

// ---- The lesson ----

// From the website's data/ (tools/README.md): a file for each lesson, with the scripts that it needs, the kit first.
const files = {};
const load = (file) => (files[file] ??= new Promise((good, bad) => document.head.append(Object.assign(document.createElement('script'), { src: `../${file}`, onload: good, onerror: () => bad(new Error(`${file} can't be read`)) }))));
async function read(key) {
  const answer = await fetch(`../data/${key}.json`);
  if (!answer.ok) throw new Error(`No lesson ${key}`);
  const lesson = lessonFrom(await answer.text());
  for (const file of lesson.files) await load(file);
  return lesson;
}

let F = null; // the film that is open

/** The drawing as it is before anything is moved, in place of the one that was there. The tasks of [before] are solved in it, and [next] begins. */
function build(before = [], next) {
  F.now?.stage.stop();
  F.now?.drawn.stop?.();
  clock.restart(F.lesson.id);
  const box = make('div', 'stage'), controls = make('div', 'controls'), { lesson, work } = F;
  work.replaceChildren(box, controls);
  const stage = new Stage(box, controls, () => F?.changed?.());
  stage.calm = false; // a film moves, whatever the person has set for other pages
  const drawn = visuals[lesson.move.visual](stage, lesson.move.options ?? {}) ?? {};
  F.now = { stage, drawn, box, controls };
  F.begun = null;
  for (const i of before) { begin(i); solve(i); }
  if (next !== undefined) begin(next);
  dress();
  return F.now;
}
/** In a lesson for small children a drawing is told which task begins. */
function begin(i) {
  if (!F.lesson.young || F.begun === i) return;
  F.begun = i;
  F.now.drawn.begin?.(F.lesson.move.tasks[i].check);
}
const check = (i) => !!F.now.drawn.checks[F.lesson.move.tasks[i].check]();
/** Some can be solved only after the task before, which a film may have left out. */
const solve = (i) => {
  // A lesson looks whether a task is done after each change, and some drawings remember it.
  const own = () => { F.now.drawn.solve[F.lesson.move.tasks[i].check](); check(i); };
  try { own(); } catch (e) { if (!i) throw e; solve(i - 1); own(); }
};
/** Leaves out the controls that the film doesn't touch. */
function dress() {
  if (F.used) F.now.stage.parts.forEach((p, i) => { if (p.kind !== 'handle') p.box.classList.toggle('unused', !F.used.has(i)); });
  if (F.numbers) for (const n of F.work.querySelectorAll('.numbers')) n.style.minHeight = `${F.numbers}px`;
}

// ---- What a finger does ----
//
// A move is { travel, act, after, place(), start(), step(p), end() }: the finger goes to place() in `travel` seconds, is down for `act` and
// waits for `after`. step(p) is called with 0 to 1 while it is down, and place(p) is where the finger is then.

const middle = (e) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
/** From units of the drawing to units of the picture. */
const spot = ([x, y]) => {
  const { stage, box } = F.now, v = stage.view, b = (v?.root ?? box).getBoundingClientRect();
  return v ? [b.left + x * b.width / v.width, b.top + y * b.height / v.height] : [b.left + x, b.top + y];
};
const send = (e, type, [x, y]) => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1 });
  // By the clock of the film, for a drawing that looks how quick a finger was.
  Object.defineProperty(event, 'timeStamp', { value: performance.now() });
  e.dispatchEvent(event);
};
const pressed = (b, p) => b.style.setProperty('--press', soft(p < 0.5 ? p * 4 : (1 - p) * 4));
const range = (a) => (a.max - a.min) || 1;

/** Moves part [i] of the drawing to [goal]: { values, at }. */
function movePart(i, goal) {
  const part = () => F.now.stage.parts[i], { kind, axes } = part(), now = part().get();
  let from = now;
  const values = (p) => goal.values.map((to, k) => {
    const v = mix(from[k], to, p), step = axes[k].step;
    // For small children a thing goes where the finger is, and to a full place when it is let go.
    return p >= 1 ? to : F.lesson.young ? v : step && step !== 'any' ? limit(snap(v - (axes[k].min ?? 0), step) + (axes[k].min ?? 0), Math.min(from[k], to), Math.max(from[k], to)) : v;
  });
  const start = () => { from = part().get(); };
  if (kind === 'handle') {
    const [a, b] = [part().at(), goal.at], far = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const move = { kind, part: i, travel: 0.5, act: limit(0.8 + far / 170, 0.9, 2.1), after: 0.25, place: () => middle(part().box) };
    if (axes.length && F.lesson.young) {
      const hold = (on) => { F.now.stage.held = on; };
      return { ...move, start: () => { start(); hold(true); }, step: (p) => part().set(values(ease(p))), end: () => { hold(false); part().set(goal.values); } };
    }
    if (axes.length) return { ...move, start, step: (p) => part().set(values(ease(p))), end: () => part().set(goal.values) };
    // Without numbers of its own it is dragged as a finger would.
    let pen, first;
    return { ...move, start: () => { first = part().at(); pen = middle(part().box); send(part().box, 'pointerdown', pen); },
      step: (p) => { const s = spot(first), e = spot(goal.at), q = ease(p); pen = [0, 1].map((k) => mix(s[k], e[k], q)); send(part().box, 'pointermove', pen); },
      end: () => { send(part().box, 'pointermove', spot(goal.at)); send(part().box, 'pointerup', spot(goal.at)); } };
  }
  if (kind === 'slider') {
    const far = Math.abs(goal.values[0] - now[0]) / range(axes[0]);
    const thumb = () => { const b = part().box.querySelector('input').getBoundingClientRect(), p = (part().get()[0] - axes[0].min) / range(axes[0]); return [b.left + 15 + (b.width - 30) * limit(p, 0, 1), b.top + b.height / 2]; };
    return { kind, part: i, travel: 0.5, act: 0.9 + far * 1.1, after: 0.25, place: thumb, start, step: (p) => part().set(values(ease(p))), end: () => part().set(goal.values) };
  }
  if (kind === 'choice') {
    const b = () => part().all[goal.values[0]];
    let done = false;
    return { kind, part: i, travel: 0.5, act: 0.3, after: 0.45, place: () => middle(b()), start: () => { done = false; },
      step: (p) => { pressed(b(), p); if (p > 0.5 && !done) { done = true; part().set(goal.values); } }, end: () => { pressed(b(), 0); if (!done) part().set(goal.values); } };
  }
  // A stepper: a tap for each step, quicker when there are many.
  const step = axes[0].step || 1, taps = Math.max(1, Math.round(Math.abs(goal.values[0] - now[0]) / step)), up = goal.values[0] > now[0];
  const b = () => (up ? part().more : part().less);
  let done = 0;
  const tap = (n) => { while (done < n) { done++; part().set([done === taps ? goal.values[0] : from[0] + (up ? 1 : -1) * done * step]); } };
  return { kind, part: i, travel: 0.45, act: taps < 4 ? taps * 0.42 : Math.min(2.4, 0.9 + taps * 0.13), after: 0.2, beats: taps, place: () => middle(b()), start: () => { start(); done = 0; },
    step: (p) => { tap(Math.min(taps, Math.floor(p * taps + 0.5))); pressed(b(), (p * taps) % 1); }, end: () => { tap(taps); pressed(b(), 0); } };
}
/** Taps a button, found by find(), and waits for what it starts. */
function pressButton(find, after = 0.3) {
  let done = false;
  const act = () => { if (!done) { done = true; find().click(); } };
  return { kind: 'press', travel: 0.5, act: 0.3, after, place: () => middle(find()), start: () => { done = false; }, step: (p) => { pressed(find(), p); if (p > 0.5) act(); }, end: () => { pressed(find(), 0); act(); } };
}

/** What a lesson's own film can do: see README.md. run(move) does a move, and gives a promise. */
const own = (run) => ({
  get stage() { return F.now.stage; },
  move: (from, to, seconds = 1.2, act = null) => {
    let e;
    const at = (p) => [mix(from[0], to[0], p), mix(from[1], to[1], p)];
    return run({ kind: 'own', travel: 0.5, act: seconds, after: 0.2, place: (p = 0) => spot(at(ease(p))),
      start: () => { if (act) act(...from); else { const s = spot(from); e = document.elementFromPoint(...s) ?? F.now.box; send(e, 'pointerdown', s); } },
      step: (p) => { const q = at(ease(p)); if (act) act(...q); else send(e, 'pointermove', spot(q)); F.now.stage.update(); },
      end: () => { if (act) act(...to); else { send(e, 'pointermove', spot(to)); send(e, 'pointerup', spot(to)); } F.now.stage.update(); } });
  },
  tap: (x, y) => {
    let done = false;
    const tap = () => { if (done) return; done = true; const s = spot([x, y]), e = document.elementFromPoint(...s) ?? F.now.box; send(e, 'pointerdown', s); send(e, 'pointerup', s); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: s[0], clientY: s[1] })); F.now.stage.update(); };
    return run({ kind: 'own', travel: 0.45, act: 0.3, after: 0.3, place: () => spot([x, y]), start: () => { done = false; }, step: (p) => { if (p > 0.5) tap(); }, end: tap });
  },
  press: (words, after = 0.3) => {
    // The button stays the same one when its words change as it is pressed.
    const same = (x) => (x ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim();
    let b = null;
    return run(pressButton(() => {
      if (b?.isConnected) return b;
      b = [...F.now.controls.querySelectorAll('button'), ...F.now.box.querySelectorAll('button')].find((x) => same(x.textContent) === same(words) || same(x.ariaLabel) === same(words));
      if (!b) throw new Error(`The drawing has no button "${words}"`);
      return b;
    }, after));
  },
  set: (part, ...values) => run(movePart(part, { values, at: F.now.stage.parts[part].at?.() })),
  wait: (seconds) => run(waiting(seconds)),
});
const waiting = (seconds) => ({ kind: 'wait', travel: 0, act: 0, after: seconds, place: null, start() {}, step() {}, end() {} });

// ---- Trying it out: what has to be moved for each task ----

const STEP = 1 / 30;
// Nothing is seen while it is tried out, so 3D is drawn the plain way then: making it ready for the graphics chip takes long.
let trying = false;
const context = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return trying && kind === 'webgl2' ? null : context.call(this, kind, ...rest); };
/** Lets the drawing go on for [seconds], or until done(). Gives how long that was. */
function pass(seconds, done = () => false) {
  let t = 0;
  while (t < seconds - 1e-9 && !done()) { clock.advance(STEP); t += STEP; }
  return t;
}
const lasts = (m) => m.travel + m.act + m.after;
/** Does a move at once. */
function atOnce(m) {
  m.start();
  m.step(0.55);
  m.end();
  if (m.after > 0.5) pass(m.after);
  F.numbers = Math.max(F.numbers, ...[...F.work.querySelectorAll('.numbers')].map((n) => n.offsetHeight));
}
const state = () => F.now.stage.parts.map((p) => ({ values: p.get(), at: p.at?.() }));
const differs = (part, a, b) => (part.axes.length ? a.values.some((v, k) => Math.abs(v - b.values[k]) > range(part.axes[k]) * 1e-4) : part.kind === 'handle' && Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 2);
const hidden = (part) => part.box.hidden || part.box.closest('[hidden]') !== null;

/** Moves everything to where [goal] has it, and gives the moves as functions that make them. */
function bring(goal, order) {
  const out = [];
  for (let round_ = 0; round_ < 3; round_++) {
    let some = false;
    for (const i of order) {
      const part = F.now.stage.parts[i];
      if (!part || part.kind === 'buttons' || hidden(part) || !differs(part, state()[i], goal[i])) continue;
      const make_ = () => movePart(i, goal[i]), m = make_();
      atOnce(m);
      out.push({ make: make_, seconds: lasts(m), part: i });
      some = true;
    }
    if (!some) break;
  }
  return out;
}
/** Taps button [b] of part [i] until the task is done, as often as 12 times. */
function tapUntil(task, i, b, most = 12) {
  const out = [];
  let still = 0;
  for (let n = 0; n < most; n++) {
    const find = () => F.now.stage.parts[i].all[b];
    if (!find() || hidden(F.now.stage.parts[i])) return null;
    const before = F.now.box.innerHTML;
    atOnce({ ...pressButton(find), after: 0 });
    const waited = check(task) ? 0.3 : pass(9, () => check(task) || !clock.busy) + 0.35;
    out.push({ make: () => pressButton(find, n && !(waited > 0.5) ? 0.12 : waited), seconds: 0.8 + (n && !(waited > 0.5) ? 0.12 : waited), part: i });
    if (check(task)) return out;
    still = F.now.box.innerHTML === before ? still + 1 : 0;
    if (still > 1 || waited > 6) return null;
  }
  return null;
}

/** How task [i] is shown: { how, moves, seconds, used }. how is 'film' (the lesson's own), 'parts', 'buttons', 'jump' (the finger doesn't get there) or 'fade'. */
async function find(i, earlier) {
  const { lesson } = F, name = lesson.move.tasks[i].check;
  build(earlier, i);
  const film = F.now.drawn.film?.[name];
  if (film) {
    let seconds = 0;
    const used = new Set(), parts = F.now.stage.parts;
    await film.call(F.now.drawn.film, own(async (m) => {
      seconds += lasts(m);
      const before = state();
      const at = m.place?.();
      if (at) parts.forEach((p, k) => { const b = p.box.getBoundingClientRect(); if (p.kind !== 'handle' && at[0] >= b.left && at[0] <= b.right && at[1] >= b.top && at[1] <= b.bottom) used.add(k); });
      atOnce(m);
      state().forEach((s, k) => { if (parts[k].kind !== 'handle' && differs(parts[k], before[k], s)) used.add(k); });
    }));
    return { how: 'film', seconds, used, reached: check(i) };
  }
  solve(i);
  const goal = state(), kinds = F.now.stage.parts.map((p) => p.kind), all = kinds.map((_, k) => k);
  // What is chosen first often sets the rest back, so the choices come first.
  const first = [...all].sort((a, b) => (kinds[b] === 'choice') - (kinds[a] === 'choice'));
  const taps = F.now.stage.parts.flatMap((p, k) => (p.kind === 'buttons' ? p.all.map((_, b) => [k, b]) : [])).slice(0, 8);
  const tries = [];
  const attempt = (order, before, after) => {
    build(earlier, i);
    const moves = [];
    if (before) {
      const f = () => F.now.stage.parts[before[0]].all[before[1]];
      if (hidden(F.now.stage.parts[before[0]])) return null;
      atOnce({ ...pressButton(f), after: 0.6 });
      moves.push({ make: () => pressButton(f, 0.4), seconds: 1.2, part: before[0] });
      if (check(i)) return null;
    }
    moves.push(...bring(goal, order));
    let reached = check(i);
    if (!reached && after) {
      const more = tapUntil(i, ...after);
      if (!more) return null;
      moves.push(...more);
      reached = true;
    }
    if (!reached && !after && clock.busy && moves.length) {
      // What was moved may take its time.
      const waited = pass(9, () => check(i)) + 0.35;
      if ((reached = check(i))) moves.push({ make: () => waiting(waited), seconds: waited, part: moves[0].part });
    }
    const t = { how: after ? 'buttons' : 'parts', moves, reached, seconds: moves.reduce((s, m) => s + m.seconds, 0), used: new Set(moves.map((m) => m.part)) };
    if (moves.length) tries.push(t);
    return t;
  };
  if (!attempt(first)?.reached && (first.every((k, n) => k === n) || !attempt(all)?.reached)) {
    for (const t of taps) attempt(first, null, t);
    if (!tries.some((t) => t.reached)) for (const a of taps) { attempt(first, a); for (const b of taps) if (!tries.some((t) => t.reached)) attempt(first, a, b); }
  }
  const good = tries.filter((t) => t.reached).sort((a, b) => a.seconds - b.seconds)[0];
  // Many moves one after another are quicker, each.
  const brisk = (t) => { const waits = Math.max(0, ...t.moves.map((m) => m.seconds)) > 6, quick = waits ? 1 : limit(7 / t.seconds, 0.6, 1); return { ...t, quick, seconds: t.seconds * quick }; };
  if (good) return brisk(good);
  // Not all the way: what can be moved is, and solve() does the rest at the end.
  const some = tries.filter((t) => t.how === 'parts').sort((a, b) => b.moves.length - a.moves.length)[0];
  return some ? { ...brisk(some), how: 'jump' } : { how: 'fade', moves: [], seconds: 0.9, used: new Set() };
}

// ---- The scenes ----

const mark = () => icon(CHECK);
function scenery() {
  const { lesson, plan: p, options } = F;
  F.shown = [];
  /** [e] is seen from item.from to item.to; words that follow others in the same place slide in. */
  const show = (e, item, more = {}) => { e.style.opacity = 0; F.shown.push({ e, from: item.from, to: item.to, ...more }); return e; };
  for (const s of [...root.querySelectorAll('.scene:not(.draw)')]) s.remove();
  const captions = make('div', 'captions over');
  F.layer.replaceChildren(captions, F.work);
  for (const one of F.pictures?.splice(0) ?? []) one.stop?.();
  F.pictures ??= [];
  /** A picture of a lesson for small children: its drawing, which nobody moves here. */
  const drawing = ({ visual: name, options: given = {} }, className) => {
    const box = make('div', `stage ${className}`), stage = new Stage(box, make('div'), () => {});
    F.pictures.push(stage, visuals[name](stage, given) ?? {});
    const { width, height } = stage.view;
    box.style.setProperty('--ratio', width / height);
    return box;
  };
  for (const s of p.scenes) {
    if (s.task !== undefined) {
      if (!options.clean) for (const i of s.items) captions.append(show(i.kind === 'done' ? make('div', 'done t', mark(), make('span', '', rich(i.text))) : make('div', 'caption t', rich(i.text)), i));
      continue;
    }
    const page = make('div', `scene ${s.name === 'question' || s.name === 'answer' ? s.name : 'alone'}`), of = (kind) => s.items.filter((i) => i.kind === kind);
    if (s.name === 'question') {
      for (const i of of('lead')) page.append(show(make('div', 'lead t', rich(i.text)), i));
      const ask = of('ask')[0], list = make('div', 'list');
      page.append(show(make('div', 'ask t', rich(ask.text)), ask), ...of('code').map((i) => show(make('div', 'lines', i.text), i)), list);
      for (const i of of('option')) list.append(show(make('div', 'card t', make('span', '', rich(i.text))), i, { rise: 18 }));
    } else if (s.name === 'answer') {
      const [recap, right, formula] = ['recap', 'right', 'formula'].map((k) => of(k)[0]), then = make('div', 'over');
      page.append(show(make('div', 'recap t', rich(recap.text)), recap), show(make('div', 'right card t', make('span', '', rich(right.text)), mark()), right, { lit: right.from + 0.55 }), then);
      for (const i of of('then')) then.append(show(make('div', 'then t', rich(i.text)), i));
      if (formula) page.append(show(make('div', 'formula', tex(formula.text, true)), formula));
    } else if (lesson.young && s.name !== 'end') {
      page.className = 'scene small';
      const words = make('div', 'over'), list = make('div', 'pictures');
      page.append(words);
      for (const i of s.items) {
        if (i.kind === 'say') words.append(show(make('div', 'ask t', rich(i.text)), i));
        else if (i.kind === 'picture') page.append(show(drawing(i.picture, s.name === 'choose' ? 'asked' : 'large'), i));
        else list.append(show(make('div', 'choice-of', drawing(i.picture, ''), i.lit ? mark() : null), i, { rise: 18, lit: i.lit, gone: i.gone }));
      }
      if (s.name === 'choose') page.append(list);
    } else for (const i of s.items) page.append(show(make('div', `${i.kind} t`, rich(i.text)), i));
    root.append(page);
    F.shown.push({ e: page, page: true, from: s.from, to: s.to });
    fit(page);
  }
  const drawn = p.scenes.filter((s) => s.task !== undefined);
  F.drawing = drawn.length ? [drawn[0].from, drawn.at(-1).to] : null;
}
/** Words that are too tall for the picture are set smaller, down to the size that can be read on a phone. */
function fit(page) {
  const f = page.querySelector('.formula math');
  if (f) for (let size = 44; size > 15 && f.parentElement.scrollWidth > f.parentElement.clientWidth; size -= 2) f.style.fontSize = `${size}px`;
  const lines = page.querySelector('.lines');
  if (lines) for (let size = 25; size > 16 && lines.scrollWidth > lines.clientWidth; size--) lines.style.fontSize = `${size}px`;
  const tall = () => Math.max(0, ...[...page.children].map((e) => e.getBoundingClientRect().bottom)) - Math.min(...[...page.children].map((e) => e.getBoundingClientRect().top));
  const big = page.querySelectorAll('.ask, .keep, .lead, .title'), small = page.querySelectorAll('.card, .then');
  for (let k = 0; k < 6 && tall() > HIGH; k++) {
    for (const e of big) e.style.fontSize = `${Math.max(36, 41 - k)}px`;
    for (const e of small) { e.style.fontSize = `${Math.max(24, 27 - k)}px`; if (e.matches('.card')) e.style.padding = `${Math.max(9, 14 - k)}px 22px`; }
    page.querySelector('.list')?.style.setProperty('gap', '8px');
  }
}
/** The size of the drawing: as large as the words over it and the controls under it leave room for. */
function room() {
  const { layer, work } = F, captions = [...layer.querySelectorAll('.captions > *')];
  const { stage, box, controls } = F.now, solid = box.querySelector(':scope > div > canvas')?.parentElement;
  const numbers = [...work.querySelectorAll('.numbers')].reduce((s, n) => s + Math.max(F.numbers, n.offsetHeight) + 14, 0);
  // With what the drawing hides for now, so that nothing moves when it comes back.
  const away = stage.parts.filter((p) => p.kind !== 'handle' && p.box.hidden);
  for (const p of away) p.box.hidden = false;
  const under = numbers + (controls.offsetHeight ? controls.offsetHeight + 14 : 0);
  for (const p of away) p.box.hidden = true;
  const ratio = stage.view ? stage.view.height / stage.view.width : 0.9;
  // The words are as large as they can be without making the drawing smaller.
  let size = 34, words = 0;
  for (; ; size--) {
    layer.style.setProperty('--caption', `${size}px`);
    words = captions.length ? Math.max(...captions.map((e) => e.offsetHeight)) + 24 : 0;
    const wide = (HIGH - words - under) / ratio;
    if (wide >= WIDE || size <= 25 || (size <= 28 && wide >= 380)) break;
  }
  layer.style.setProperty('--words', `${words}px`);
  const left = HIGH - words - under;
  work.style.setProperty('--drawn', `${Math.floor(Math.min(WIDE, solid ? WIDE : left / ratio))}px`);
  work.style.setProperty('--deep', `${Math.floor(Math.min(WIDE, left))}px`);
  F.size = { words, under, left, wide: Math.min(WIDE, solid ? WIDE : left / ratio) };
}

// ---- One picture ----

const SEEN = 0.28, GONE = 0.18;
function paint(t) {
  // What comes first is there from the first picture: that is the one an app shows for the video.
  const comes = (s) => (s.from ? soft((t - s.from) / SEEN) : 1), look = (s) => comes(s) * (s.to >= F.plan.seconds - 1e-6 ? 1 : 1 - soft((t - s.to + GONE) / GONE));
  for (const s of F.shown) {
    const on = look(s) * (s.gone ? 1 - 0.65 * soft((t - s.gone) / 0.35) : 1);
    if (s.page) { s.e.style.visibility = t >= s.from && (t < s.to || s.to >= F.plan.seconds - 1e-6) ? 'visible' : 'hidden'; continue; }
    if (s.last !== on) { s.last = on; s.e.style.opacity = round(on, 3); s.e.style.transform = on >= 1 ? '' : `translateY(${round((s.rise ?? 10) * (1 - comes(s)), 2)}px)`; }
    if (s.lit) s.e.style.setProperty('--lit', round(soft((t - s.lit) / 0.35), 3));
  }
  if (F.drawing) {
    const [from, to] = F.drawing, last = to >= F.plan.seconds - 1e-6, seen = t >= from && (t < to || last);
    F.layer.style.visibility = seen ? 'visible' : 'hidden';
    F.work.style.opacity = seen ? round((from ? soft((t - from) / 0.45) : 1) * (last ? 1 : 1 - soft((t - to + 0.25) / 0.25)) * (F.blink ?? 1), 3) : 0;
  }
  const { at, seen = 0, down = 0 } = F.touch ?? {};
  finger.style.opacity = round(seen, 3);
  if (at && seen) { finger.style.transform = `translate(${round(at[0])}px,${round(at[1])}px)`; finger.style.setProperty('--down', round(down, 3)); }
}
/** Goes on with the task that is shown at [t]: starts and ends moves, and says where the finger is. */
async function act(t) {
  F.touch = null;
  F.blink = 1;
  for (const s of F.plan.scenes) {
    if (s.task !== undefined && t >= s.from && !F.runs[s.task]?.over) begin(s.task);
    if (s.task === undefined || t < s.begin) continue;
    const run = (F.runs[s.task] ??= { queue: [], cursor: s.begin, last: null });
    if (run.over) continue;
    const how = F.found[s.task], k = F.plan.tempo * (how.quick ?? 1);
    const add = (m) => new Promise((done) => run.queue.push({ ...m, done }));
    if (!run.begun) {
      run.begun = true;
      if (how.how === 'film') {
        const film = F.now.drawn.film;
        run.wait = true;
        film[F.lesson.move.tasks[s.task].check](own(add)).catch((e) => { F.wrong = e; }).finally(() => { run.wait = false; });
        await settle();
      } else for (const m of how.moves) run.queue.push({ make: m.make, done() {} });
    }
    // All moves up to now, in order. More than one when it goes quickly to a later place.
    while (run.queue.length) {
      let m = run.queue[0];
      if (m.make) m = run.queue[0] = { ...m.make(), done: m.done };
      const down = run.cursor + m.travel * k, up = down + m.act * k, end = up + m.after * k;
      run.from ??= run.last;
      if (t >= down && !m.started) { m.started = true; m.start(); }
      if (t >= up && !m.ended) { m.ended = true; m.end(); if (m.place) run.last = m.place(1); }
      if (t < end) {
        if (m.started && !m.ended) m.step((t - down) / (up - down));
        if (m.place) {
          const p = limit((t - down) / (up - down || 1), 0, 1), goal = m.place(p), on = soft((t - run.cursor) / (m.travel * k || 1));
          const from = run.from ?? [goal[0] + 46, goal[1] + 120];
          // Down a moment before it moves something, and up a moment after.
          const press_ = m.beats ? soft(1.6 - Math.abs(((p * m.beats) % 1) - 0.5) * 3.2) : soft(Math.min((t - down) / 0.12 + 1, (up - t) / 0.12 + 1));
          F.touch = { at: t < down ? [0, 1].map((n) => mix(from[n], goal[n], ease(on))) : goal, seen: run.from && !run.away ? 1 : soft((t - run.cursor) / 0.25), down: press_ };
          if (m.after * k > 0.9 && t > up) F.touch.seen = 1 - soft((t - up - 0.2) / 0.35);
        } else if (run.last) F.touch = { at: run.last, seen: run.away ? 0 : m.after * k > 0.9 ? 1 - soft((t - down) / 0.35) : 1, down: 0 };
        break;
      }
      run.cursor = end;
      run.from = run.last;
      run.away = m.after * k > 0.9 || (run.away && !m.place);
      run.queue.shift();
      m.done();
      if (how.how === 'film') await settle();
    }
    if (how.how === 'fade') F.blink = 1 - soft(1 - Math.abs(t - (s.begin + s.solved) / 2) / (0.45 * k));
    const half = how.how === 'fade' ? (s.begin + s.solved) / 2 : s.solved;
    if (t >= half && !run.solved && !run.wait && !run.queue.length) {
      run.solved = true;
      // As exact as the lesson has it. What a button set going is left as it came.
      if (!(how.how === 'buttons' || how.how === 'film') || !check(s.task)) solve(s.task);
    }
    if (run.solved && !run.queue.length) {
      const out = 1 - soft((t - s.solved) / 0.35);
      if (run.last && out > 0 && !run.away) F.touch = { at: run.last, seen: out, down: 0 };
      if (t > s.solved + 0.6) run.over = true;
    }
    if (!run.over) break;
  }
}

const seen = new MutationObserver(() => {});
seen.observe(document.body, { attributes: true, childList: true, characterData: true, subtree: true });

const film = {
  SIZE, SAFE,
  /** Opens the film of a lesson. options: { theme, scenes, line, clean, hand }. */
  async open(key, options = {}) {
    film.pause();
    trying = false;
    F?.now?.stage.stop();
    for (const one of F?.pictures ?? []) one.stop?.();
    theme.textContent = `:root{${Object.entries(THEMES[options.theme ?? 'dark']).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
    style.colorScheme = options.theme ?? 'dark';
    finger.style.opacity = 0;
    F = null;
    const lesson = await read(key);
    const layer = make('div', 'scene draw'), work = make('div', 'work');
    layer.append(work);
    root.replaceChildren(layer);
    document.body.classList.toggle('hand', !!options.hand);
    F = { key, lesson, options, layer, work, numbers: 0, runs: [], shown: [], at: 0 };
    layer.style.visibility = 'visible';
    work.style.opacity = 0;
    if (options.hand) return hand();
    // A task that is left out isn't solved either: the drawing goes from one that is shown to the next that is.
    const names = sceneNames(lesson, options.line);
    let tasks = lesson.move.tasks.map((_, i) => i).filter((i) => !options.scenes || options.scenes.includes(`task-${i + 1}`)), scenes = options.scenes;
    trying = true;
    for (;;) {
      F.found = [];
      for (const [k, i] of tasks.entries()) F.found[i] = await find(i, tasks.slice(0, k));
      F.plan = plan(lesson, F.found.map((f) => f?.seconds), { ...options, scenes });
      // Too long for a short video: without the longest of the tasks between the first and the last.
      if (options.scenes || options.all || F.plan.seconds <= MOST || tasks.length < 3) break;
      const long = (i) => { const s = F.plan.scenes.find((x) => x.task === i); return s.to - s.from; };
      const out = tasks.slice(1, -1).sort((a, b) => long(b) - long(a))[0];
      tasks = tasks.filter((i) => i !== out);
      scenes = names.filter((n) => !n.startsWith('task') || tasks.includes(Number(n.slice(5)) - 1));
    }
    trying = false;
    F.used = new Set(F.found.flatMap((f) => [...(f?.used ?? [])]));
    scenery();
    await film.seek(0);
    return film.about();
  },
  /** Its plan, for the page and the tool. */
  about: () => ({ key: F.key, title: F.lesson.title, names: sceneNames(F.lesson, F.options.line), seconds: F.plan.seconds, tempo: F.plan.tempo, scenes: F.plan.scenes, how: F.lesson.move.tasks.map((_, i) => F.found[i]?.how ?? 'out'), size: F.size }),
  /** Starts again, and goes to [t] at once. */
  async seek(t) {
    // The tasks that are over are solved without their moves.
    const over = F.plan.scenes.filter((s) => s.task !== undefined && t >= s.to).map((s) => s.task);
    build(over);
    F.runs = [];
    for (const i of over) F.runs[i] = { over: true };
    room();
    F.at = Math.min(t, F.plan.seconds);
    await act(F.at);
    paint(F.at);
  },
  /** Goes on to [t]. True when the picture may have changed. */
  async to(t) {
    const before = F.at, there = F.layer.style.visibility !== 'hidden';
    F.at = Math.min(t, F.plan.seconds);
    const ran = F.at > before && clock.advance(t - before);
    await act(F.at);
    paint(F.at);
    if (F.wrong) { const e = F.wrong; F.wrong = null; throw e; }
    const drawing = there || F.layer.style.visibility !== 'hidden';
    return seen.takeRecords().some((m) => drawing || !F.layer.contains(m.target)) || (ran && drawing);
  },
  get now() { return F?.at ?? 0; },
  get seconds() { return F?.plan?.seconds ?? 0; },
  playing: false,
  /** Plays from where it is. each(t) is called for every picture. */
  play(speed = 1, each = () => {}) {
    if (film.playing) return;
    film.playing = true;
    const turn = (film.turn = (film.turn ?? 0) + 1);
    let last = clock.real.now();
    const next = async () => {
      if (!film.playing || film.turn !== turn) return;
      const now = clock.real.now(), passed = Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      if (F.plan) {
        await film.to(F.at + passed);
        if (F.at >= F.plan.seconds) film.playing = false;
      } else { clock.advance(passed); point(); }
      each(F.at);
      clock.real.frame(next);
    };
    clock.real.frame(next);
  },
  pause() { film.playing = false; },
  safe(on) { document.getElementById('safe').hidden = !on; },
  /** How much larger than its units the page shows it, so that pictures made of points stay sharp. */
  scale(k) { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => k }); },
  /** What can be seen now, for the checks: [{ text, size, box, over }]. */
  texts() {
    return [...document.querySelectorAll('.t, .formula, .numbers, .controls > *')].filter((e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.5) return false; } return e.textContent.trim(); })
      .map((e) => { const b = e.getBoundingClientRect(); return { kind: e.className, text: e.textContent.slice(0, 60), size: parseFloat(getComputedStyle(e).fontSize) * HALF, box: [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * HALF)), wide: e.scrollWidth > e.clientWidth + 2 }; });
  },
  box: () => { const b = F.now.box.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * HALF)); },
};

// ---- By hand ----

/** The drawing alone, to be moved by the person: with its words, and a dot where the finger is. */
let touching = null, lifted = null;
function hand() {
  build();
  const { lesson, layer, work, now } = F, words = make('div', 'captions over'), list = lesson.move.tasks;
  layer.replaceChildren(words, work);
  // The room for the longest of the words, from the start.
  const all = list.flatMap((t) => [make('div', 'caption t', rich(t.ask)), make('div', 'done t', mark(), make('span', '', rich(t.done)))]);
  words.append(...all);
  room();
  all.forEach((e) => { e.style.opacity = 0; });
  let i = 0;
  const show = (k) => all.forEach((e, n) => { e.style.opacity = n === k ? 1 : 0; });
  show(0);
  begin(0);
  work.style.opacity = 1;
  F.changed = () => {
    if (!list[i] || F.held || !check(i)) return;
    show(i * 2 + 1);
    i++;
    F.held = true;
    if (list[i]) clock.real.later(() => { if (F?.now === now) { F.held = false; show(i * 2); begin(i); F.changed(); } }, (0.75 + flat(list[i - 1].done).split(' ').length * 0.29) * 1000 + 800);
  };
  film.play();
  return { key: F.key, title: lesson.title, hand: true, size: F.size };
}
function point() {
  const now = clock.real.now();
  if (touching) F.touch = { at: touching, seen: 1, down: 1 };
  else if (lifted) F.touch = { at: lifted.at, seen: 1 - soft((now - lifted.when) / 300), down: 0 };
  const { at, seen: on = 0, down = 0 } = F.touch ?? {};
  finger.style.opacity = on;
  if (at) { finger.style.transform = `translate(${at[0]}px,${at[1]}px)`; finger.style.setProperty('--down', down); }
}
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
  window.addEventListener(type, (e) => {
    if (!F?.options.hand || !e.isTrusted) return;
    if (type === 'pointerdown' || (type === 'pointermove' && touching)) touching = [e.clientX, e.clientY];
    else if (type !== 'pointermove') { if (touching) lifted = { at: touching, when: clock.real.now() }; touching = null; }
  }, true);
}

window.film = film;
