// A copying collector: memory in two halves of 24 places. Gaps lie between the things in use, and a large one fits into none. Copying moves what is in use into the other half, side by side.
visual('programming-clean-copying', (stage) => {
  const W = 360, H = 292, N = 24, U = 14.5, LEFT = 6, HIGH = 36, LANE = [82, 152], TRAY = 232, EACH = 0.5, INK = 'stroke:none;fill:var(--text);font-weight:600', MONO = 'font-family:var(--mono);';
  const FIRST = [['A', 0, 4], ['B', 7, 2], ['C', 13, 5], ['D', 20, 3]], NAMES = 'abcdn', nameX = (k) => 40 + k * 70;
  let things, half, size = 5, pull = null, moved = null, flight = null; // things: [letter, place, size, held]. half: the one in use. flight: a copying on its way
  const begin = () => { run.rest(); things = FIRST.map((t) => [...t, true]); [half, pull, moved, flight] = [0, null, null, null]; };
  const held = () => things.filter((t) => t[3]), used = (list = things) => list.reduce((n, t) => n + t[2], 0), made = () => things.find((t) => t[0] === 'N');
  /** The gaps of the half in use: where each begins, and how long it is. What nobody holds any more is still in the way. */
  function gaps() {
    const out = [];
    let at = 0;
    for (const [, place, long] of [...things].sort((p, q) => p[1] - q[1])) { if (place > at) out.push([at, place - at]); at = place + long; }
    if (at < N) out.push([at, N - at]);
    return out;
  }
  const longest = () => Math.max(0, ...gaps().map((v) => v[1]));
  const X = (place) => LEFT + place * U;
  /** Where the new thing would go if it was let go at [x], [y]: the nearest place where it fits, or null. */
  function fit(x, y) {
    if (Math.abs(y - LANE[half] - HIGH / 2) > 32) return null;
    const at = (x - LEFT) / U - size / 2, all = gaps().filter((v) => v[1] >= size).map(([from, long]) => limit(Math.round(at), from, from + long - size));
    return all.filter((p) => Math.abs(p - at) < 2.5).sort((p, q) => Math.abs(p - at) - Math.abs(q - at))[0] ?? null;
  }
  const home = () => [W / 2, TRAY + HIGH / 2];
  function copy() {
    if (flight || pull) return;
    let at = 0;
    const list = held().sort((p, q) => p[1] - q[1]).map((t) => { const way = [t, at]; at += t[2]; return way; });
    flight = { list, t: 0 };
    if (stage.calm || !list.length) land(); else run.go();
  }
  function land() {
    moved = used(held());
    things = flight.list.map(([t, at]) => [t[0], at, t[2], true]);
    half = 1 - half;
    flight = null;
  }
  const run = stage.motion((s) => { if (!flight) return run.rest(); flight.t += s; if (flight.t > flight.list.length * EACH) { run.rest(); land(); stage.update(); } else draw(); }, { go: false, held: false });
  function release(k) { const t = things.find((v) => v[0] === (k === 4 ? 'N' : 'ABCD'[k])); if (t && !flight) { t[3] = !t[3]; } }
  begin();

  const svg = stage.svg(W, H, 'Five names at the top, two halves of memory with things in one of them, and a new thing below'), g = svg.group(), keys = svg.group();
  const block = (x, y, long, kind, word, over = false) => {
    if (!over) g.add('rect', { x: x + 1, y, width: long * U - 2, height: HIGH, rx: 8, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x + 1, y, width: long * U - 2, height: HIGH, rx: 8, class: kind });
    if (word) g.add('text', { x: x + long * U / 2, y: y + 23, class: 'middle', style: INK }, word);
  };
  function draw() {
    if (pull && !stage.held) { const p = fit(pull.x, pull.y); pull = null; if (p !== null && !made()) things.push(['N', p, size, true]); }
    g.clear();
    LANE.forEach((y, k) => {
      g.add('rect', { x: LEFT - 3, y: y - 4, width: N * U + 6, height: HIGH + 8, rx: 11, class: k === half ? 'f bold' : 'f dashed' });
      for (let p = 1; p < N; p++) g.add('line', { x1: X(p), x2: X(p), y1: y + 13, y2: y + HIGH - 13, class: 'grid' });
    });
    if (!flight && !half) g.add('text', { x: W / 2, y: LANE[1 - half] + 23, class: 'middle', style: 'paint-order:stroke;stroke:var(--card);stroke-width:8px' }, 'the other half, kept empty');
    for (const t of things) {
      const k = flight ? flight.list.findIndex((v) => v[0] === t) : -1, p = k < 0 ? 0 : limit(flight.t / EACH - k, 0, 1), q = p * p * (3 - 2 * p);
      const x = X(t[1]) + (k < 0 ? 0 : (X(flight.list[k][1]) - X(t[1])) * q), y = LANE[half] + (LANE[1 - half] - LANE[half]) * q;
      block(x, y, t[2], t[3] ? `${p === 1 ? 'd' : 'a'} area bold` : 'f dashed', t[3] ? t[0] : '');
      const n = t[0] === 'N' ? 4 : 'ABCD'.indexOf(t[0]);
      if (t[3]) g.arrow('e bold').to(nameX(n), 37, limit(nameX(n) + (x + t[2] * U / 2 - nameX(n)), x + 8, x + t[2] * U - 8), y - 1, 9);
    }
    [...NAMES].forEach((c, k) => {
      const t = things.find((v) => v[0] === (k === 4 ? 'N' : 'ABCD'[k])), on = t?.[3];
      if (k === 4 && !t) return;
      g.add('rect', { x: nameX(k) - 24, y: 4, width: 48, height: 32, rx: 10, class: on ? 'e area bold' : 'f dashed' });
      g.add('text', { x: nameX(k), y: 25, class: 'middle', style: `${INK};${MONO}font-size:16px${on ? '' : ';fill:var(--muted)'}` }, c);
    });
    if (!made()) {
      const [x, y] = pull ? [pull.x, pull.y] : home(), p = pull && fit(x, y);
      if (pull && p !== null) g.add('rect', { x: X(p) + 1, y: LANE[half], width: size * U - 2, height: HIGH, rx: 8, class: 'd area bold' });
      const near = pull && Math.abs(y - LANE[half] - HIGH / 2) <= 32;
      block(x - size * U / 2, y - HIGH / 2, size, `${near && p === null ? 'c' : 'b'} area heavy`, 'N');
      if (!pull) g.add('text', { x: W / 2, y: TRAY + HIGH + 17, class: 'middle' }, 'a new thing');
    }
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => (pull ? [pull.x, pull.y] : home()),
    to: (x, y) => { if (!flight && !made()) pull = { x: limit(x, LEFT + size * U / 2, W - LEFT - size * U / 2), y: limit(y, 60, H - 20) }; },
    axes: [{ label: 'The new thing: 1 puts it into the first gap that is large enough', min: 0, max: 1, step: 1, get: () => Number(!!made()), set: (v) => {
      const gap = gaps().find((q) => q[1] >= size);
      if (v && !made() && gap && !flight) things.push(['N', gap[0], size, true]);
    } }],
  });
  stage.tap((x, y) => { if (y < 48) { const k = [...NAMES].findIndex((_, i) => Math.abs(x - nameX(i)) < 35); if (k >= 0) { release(k); stage.update(); } } });
  [...NAMES].forEach((c, k) => keys.add('rect', { x: nameX(k) - 32, y: 0, width: 64, height: 50, class: 'plain', style: 'fill:transparent', role: 'button', tabindex: 0, 'aria-label': `The name ${c}` })
    .addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); release(k); stage.update(); } }));
  stage.numbers(() => { grip.show(!made()); return `free: **${N - used()}** | longest gap: **${longest()}** | ${moved === null ? 'nothing copied yet' : `copied: **${moved}**`}`; });
  stage.slider({ label: 'Places the new thing needs', color: 'b', min: 2, max: 10, get: () => size, set: (v) => { if (!made()) size = v; } });
  stage.buttons([['Copy', copy], ['Start again', begin]]);
  const solve = {
    gap: () => { begin(); size = 4; things.push(['N', 9, 4, true]); stage.update(); },
    large: () => { begin(); size = 8; copy(); if (flight) { run.rest(); land(); } things.push(['N', 14, 8, true]); stage.update(); },
    cheap: () => { begin(); for (const k of [0, 2, 3]) release(k); copy(); if (flight) { run.rest(); land(); } stage.update(); },
  };
  const drop = (film, place) => film.move(home(), [X(place + size / 2), LANE[half] + HIGH / 2], 1.2);
  return {
    checks: {
      gap: () => !stage.held && !flight && moved === null && !!made(),
      large: () => !stage.held && !flight && moved !== null && made()?.[2] >= 5,
      cheap: () => !stage.held && !flight && moved !== null && moved > 0 && moved <= 4,
    },
    solve,
    film: {
      gap: async (film) => { await film.set(1, 4); await drop(film, 9); },
      large: async (film) => { if (made() || moved !== null) await film.press('Start again', 0.1); await film.set(1, 8); await film.press('Copy', 2.3); await drop(film, 14); },
      cheap: async (film) => { if (made() || moved !== null) await film.press('Start again', 0.1); for (const k of [0, 2, 3]) await film.tap(nameX(k), 20); await film.press('Copy', 0.9); },
    },
  };
});
