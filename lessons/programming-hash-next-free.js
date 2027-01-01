// Linear probing: a key goes to the place of its last digit, or to the next free one. A finger drops keys in, pulls them out again, and a tap looks one up.
visual('programming-hash-next-free', (stage) => {
  const W = 360, H = 316, N = 10, INK = 'stroke:none;fill:var(--text)', HOME = [180, 30], GONE = 'gone', FIRST = [12, 47, 5], WAIT = [27, 38, 57];
  const at = (p) => [40 + (p % 5) * 70, p < 5 ? 122 : 224], rule = (key) => key % N;
  let table, wait, mark = 0, drag = null, last = null; // last: { key, way: places looked at, what: 'in', 'found' or 'missed', marks: marks passed }
  const clear = () => { table = Array(N).fill(null); wait = [...WAIT]; last = null; drag = null; for (const k of FIRST) table[rule(k)] = k; };
  clear();
  /** Goes from a key's own place to the next one until it is there, or the place is empty. */
  function look(key) {
    const way = [];
    for (let i = 0, p = rule(key); i < N; i++, p = (p + 1) % N) {
      way.push(p);
      if (table[p] === key) return { way, found: true };
      if (table[p] === null) break;
    }
    return { way, found: false };
  }
  const search = (key) => { const { way, found } = look(key); last = { key, way, what: found ? 'found' : 'missed', marks: way.filter((p) => table[p] === GONE).length }; };
  function put() {
    const key = wait[0], { way } = look(key), free = way.find((p) => table[p] === GONE || table[p] === null);
    wait.shift();
    table[free] = key;
    last = { key, way: way.slice(0, way.indexOf(free) + 1), what: 'in' };
  }
  const out = (p) => { const key = table[p]; table[p] = mark ? GONE : null; wait.push(key); last = { key, way: [], what: 'out' }; };
  const fill = (m) => { mark = m; clear(); while (wait.length) put(); last = null; };
  const svg = stage.svg(W, H, 'A table with ten places, keys in some of them, and keys that wait to be put in');
  const g = svg.group();
  stage.drawn(() => {
    if (drag && !stage.held) { const { p, x, y } = drag, [hx, hy] = p < 0 ? HOME : at(p); drag = null; if (p < 0 ? y > 80 : y < 72 && Math.hypot(x - hx, y - hy) > 20) { if (p < 0) put(); else out(p); } }
    g.clear();
    const card = (x, y, key, c) => {
      g.add('rect', { x: x - 27, y: y - 18, width: 54, height: 36, rx: 8, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 27, y: y - 18, width: 54, height: 36, rx: 8, class: `${c} area bold` });
      g.add('text', { x, y: y + 5.5, class: 'strong middle', style: INK }, key);
    };
    for (let p = 0; p < N; p++) {
      const [x, y] = at(p), n = last?.way.indexOf(p) ?? -1, stop = last?.what === 'missed' && last.way.at(-1) === p;
      g.add('rect', { x: x - 32, y: y - 23, width: 64, height: 46, rx: 10, class: n >= 0 ? `${stop ? 'c' : 'b'} heavy` : 'f' });
      g.add('text', { x: x - 30, y: y - 29 }, p);
      if (n >= 0) g.add('text', { x: x + 30, y: y - 29, class: `${stop ? 'c' : 'b'} strong end` }, n + 1);
      if (table[p] === GONE) { g.add('path', { d: `M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, class: 'f bold' }); }
      else if (table[p] !== null && drag?.p !== p) card(x, y, table[p], rule(table[p]) === p ? 'a' : 'e');
    }
    g.add('text', { x: 4, y: H - 46 + 4, class: '' }, 'After 9 it goes on at 0');
    g.add('rect', { x: 6, y: H - 27, width: 14, height: 14, rx: 4, class: 'a area bold' });
    g.add('text', { x: 26, y: H - 15 }, 'in its own place');
    g.add('rect', { x: 156, y: H - 27, width: 14, height: 14, rx: 4, class: 'e area bold' });
    g.add('text', { x: 176, y: H - 15 }, 'had to go on');
    if (wait.length) {
      if (!drag) { g.add('text', { x: 142, y: 35, class: 'end' }, 'Put in:'); if (wait.length > 1) g.add('text', { x: 220, y: 35 }, `then ${wait.slice(1, 4).join(', ')}`); }
      const [x, y] = drag?.p === -1 ? [drag.x, drag.y] : HOME;
      if (!(drag && drag.p >= 0)) card(x, y, wait[0], 'd');
    } else if (!drag) g.add('text', { x: 180, y: 35, class: 'middle' }, 'Pull a key up here to take it out');
    if (drag && drag.p >= 0) card(drag.x, drag.y, table[drag.p], 'd');
  });
  const grips = [];
  const grip = (p) => {
    let pulled = false;
    const here = () => (p < 0 ? wait.length > 0 : typeof table[p] === 'number'), home = () => (p < 0 ? HOME : at(p));
    const handle = stage.handle({
      at: () => (drag?.p === p ? [drag.x, drag.y] : home()),
      to: (x, y) => { const [hx, hy] = home(); if (!here() || (!pulled && Math.hypot(x - hx, y - hy) < 9)) return; pulled = true; drag = { p, x: limit(x, 28, W - 28), y: limit(y, 20, H - 20) }; },
      axes: [p < 0 ? { label: 'Put the next key in', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v && here()) put(); } }
        : { label: `Place ${p}: 1 looks its key up, 2 takes it out`, min: 0, max: 2, step: 1, get: () => 0, set: (v) => { if (here()) { if (v === 1) search(table[p]); else if (v === 2) out(p); } } }],
    });
    // A tap is a finger that came and went without pulling.
    const box = stage.parts.at(-1).box;
    box.addEventListener('pointerdown', () => { pulled = false; });
    box.addEventListener('pointerup', () => { if (!pulled && p >= 0 && here()) { search(table[p]); stage.update(); } });
    grips.push(() => handle.show(here()));
  };
  for (let p = -1; p < N; p++) grip(p);
  const show = () => grips.forEach((f) => f());
  stage.again.push(show);
  show();
  stage.numbers(() => {
    if (!last) return 'Tap a key to look it up';
    const n = last.way.length, looks = `${n} ${n === 1 ? 'look' : 'looks'}`;
    return { in: `${last.key} is in, after ${looks}`, out: `${last.key} is out`, found: `[d:${last.key} found], after ${looks}`, missed: `[c:${last.key} not found]: place ${last.way.at(-1)} is empty` }[last.what];
  });
  stage.choice({ label: 'What is left where a key was taken out', options: ['Leave it empty', 'Leave a mark ×'], get: () => mark, set: (m) => { if (m !== mark) fill(m); } });
  stage.buttons([['Start again', clear]]);
  const where = (key) => table.indexOf(key), up = (film, key) => { const from = at(where(key)); return film.move(from, [from[0], 30], 0.9); };
  const full = async (film) => { while (wait.length) await film.move(HOME, [180, 170], 0.5); };
  return {
    checks: { in: () => !stage.held && !wait.length && WAIT.every((k) => table.includes(k)), lost: () => !stage.held && last?.what === 'missed' && table.includes(last.key), mark: () => !stage.held && mark === 1 && last?.what === 'found' && last.marks > 0 },
    solve: {
      in: () => { while (wait.length) put(); stage.update(); },
      lost: () => { fill(0); out(where(38)); search(57); stage.update(); },
      mark: () => { fill(1); out(where(38)); search(57); stage.update(); },
    },
    film: {
      in: async (film) => { while (wait.length) await film.move(HOME, [180, 170], 0.7); },
      lost: async (film) => { if (mark) await film.press('Leave it empty'); await full(film); await up(film, 38); await film.tap(...at(where(57))); },
      mark: async (film) => { await film.press('Leave a mark ×'); await up(film, 38); await film.tap(...at(where(57))); },
    },
  };
});
