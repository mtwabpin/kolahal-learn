// More pages than memory: the edge of the memory is pulled, and a strip of time shows how long the programs work and how long they wait for pages that were put away.
visual('programming-memory-swap', (stage) => {
  const W = 360, H = 262, LEFT = 14, BOX = 40, MOST = 8, LEAST = 4, STRIP = 206, STEPS = 18, WORK = 4, U = (W - 2 * LEFT) / (STEPS * 18), INK = 'stroke:none;fill:var(--text)';
  const PAGES = [0, 1, 2, 3, 4, 5], C = (p) => 'ab'[p % 2], NAME = (p) => `${'MB'[p % 2]}${Math.floor(p / 2) + 1}`; // M1 B1 M2 B2 M3 B3, in the order in which they are needed
  let frames = MOST, alone = 0, packed = 0, head = 0, steps = [], total = 0;

  const open = () => PAGES.filter((p) => !alone || p % 2 === 0);
  const pack = () => packed === 1 && open().length > frames; // one frame is given up for pages that are made smaller
  /** Every step of the work: which page it needs, whether that one had to be fetched, and what is in the memory then. The page that wasn't used for the longest time goes. */
  function work() {
    const list = open(), room = Math.min(frames - (pack() ? 1 : 0), list.length);
    let inside = list.slice(-room), recent = [...inside], t = 0; // recent: the last used at the end
    steps = [];
    for (let k = 0; k < STEPS; k++) {
      const p = list[k % list.length], miss = !inside.includes(p);
      if (miss) inside = inside.map((q) => (q === recent[0] ? p : q));
      if (miss) recent.shift(); else recent = recent.filter((q) => q !== p);
      recent.push(p);
      const wait = miss ? (pack() ? 3 : 14) : 0;
      steps.push({ p, wait, from: t, inside });
      t += wait + WORK;
    }
    total = t;
  }
  work();
  head = total;

  const X = (t) => LEFT + t * U, edge = () => LEFT + frames * BOX + 4, waited = () => steps.reduce((s, x) => s + x.wait, 0);
  const svg = stage.svg(W, H, 'The memory as a row of frames with pages of two programs, the pages that were put away, and a strip of time');
  const g = svg.group();
  const page = (p, x, y, small, on) => {
    const s = small ? 24 : 34;
    g.add('rect', { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: 5, class: `${C(p)} area${on ? ' heavy' : ''}` });
    g.add('text', { x, y: y + 5, class: 'middle', style: INK }, NAME(p));
  };
  stage.drawn(() => {
    g.clear();
    const now = steps.findLast((s) => s.from <= head) ?? steps[0], over = head >= total, away = open().filter((p) => !now.inside.includes(p)), zip = pack();
    g.add('text', { x: LEFT, y: 18, class: 'strong' }, 'Memory');
    g.add('text', { x: LEFT + 66, y: 18 }, `room for ${frames} pages`);
    for (let f = 0; f < frames; f++) g.add('rect', { x: LEFT + f * BOX, y: 30, width: BOX - 2, height: 44, rx: 5, class: 'f' });
    now.inside.forEach((p, k) => page(p, LEFT + k * BOX + 19, 52, false, !over && p === now.p));
    const box = zip ? LEFT + (frames - 1) * BOX + 19 : 0;
    if (zip) {
      g.add('rect', { x: box - 19, y: 30, width: BOX - 2, height: 44, rx: 5, class: 'e area bold' });
      for (let k = 0; k < away.length; k++) g.add('rect', { x: box - 13, y: 37 + k * 11, width: 26, height: 8, rx: 2, class: `${C(away[k])} solid plain` });
    }
    g.add('path', { d: `M${edge() - 3} 26V78`, class: 'e heavy' });
    g.add('circle', { cx: edge() - 3, cy: 96, r: 14, class: 'e halo' });
    g.add('circle', { cx: edge() - 3, cy: 96, r: 8, class: 'e grip' });
    g.add('path', { d: `M${edge() - 3} 78V88`, class: 'e' });
    g.add('text', { x: LEFT, y: 132, class: 'strong' }, zip ? 'Put away, packed small' : 'Put away on the storage');
    if (!away.length) g.add('text', { x: LEFT, y: 160 }, 'nothing');
    away.forEach((p, k) => page(p, LEFT + 13 + k * 32, 156, true, false));
    g.add('text', { x: LEFT, y: 196, class: 'strong' }, 'Time');
    g.add('text', { x: W - LEFT, y: 196, class: waited() ? 'c end' : 'end' }, waited() ? 'red: waits for a page' : 'no waiting');
    g.add('rect', { x: LEFT, y: STRIP, width: W - 2 * LEFT, height: 34, rx: 2, class: 'f dashed', style: 'stroke-opacity:.6' });
    for (const s of steps) {
      if (s.from >= head) break;
      const mid = Math.min(s.from + s.wait, head), end = Math.min(s.from + s.wait + WORK, head);
      if (s.wait) g.add('rect', { x: X(s.from), y: STRIP, width: X(mid) - X(s.from), height: 34, class: 'c area plain' });
      if (end > mid) g.add('rect', { x: X(mid), y: STRIP, width: X(end) - X(mid) - 0.4, height: 34, class: `${C(s.p)} solid plain` });
    }
  });
  const motion = stage.motion((seconds) => {
    if (head < total) head = Math.min(total, head + seconds * 130); else motion.rest();
    stage.draw();
  }, { go: false });
  const change = (act) => { act(); work(); head = stage.calm ? total : 0; if (!stage.calm) motion.go(); };
  const set = (v) => { const f = limit(Math.round(v), LEAST, MOST); if (f !== frames) change(() => { frames = f; }); };
  stage.handle({
    at: () => [edge() - 3, 96], way: 'sideways', to: (x) => set((x - LEFT - 1) / BOX),
    axes: [{ label: 'Pages that fit into the memory', min: LEAST, max: MOST, step: 1, get: () => frames, set }],
  });
  stage.numbers(() => `Work **${STEPS * WORK}** | waiting **${waited()}**`);
  stage.choice({ label: 'Open programs', options: ['Music and Browser', 'Only Music'], get: () => alone, set: (v) => { if (v !== alone) change(() => { alone = v; }); } });
  stage.choice({ label: 'Where pages are put away', options: ['On the storage', 'Packed in memory'], get: () => packed, set: (v) => { if (v !== packed) change(() => { packed = v; }); } });
  const go = (f, a, z) => () => { change(() => { [frames, alone, packed] = [f, a, z]; }); stage.update(); };
  return {
    checks: { less: () => frames < 6 && !alone && !packed, close: () => frames < 6 && alone === 1, pack: () => frames < 6 && !alone && packed === 1 },
    solve: { less: go(5, 0, 0), close: go(5, 1, 0), pack: go(5, 0, 1) },
    film: {
      less: async (film) => { await film.set(0, 5); await film.wait(2); },
      close: async (film) => { await film.press('Only Music'); await film.wait(0.3); },
      pack: async (film) => { await film.press('Music and Browser', 0.1); await film.press('Packed in memory'); await film.wait(0.8); },
    },
  };
});
