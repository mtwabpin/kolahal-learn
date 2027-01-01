// A pipe between two programs: one puts pieces in, the other takes them out. The pace of each is pulled up and down, and a strip for each shows when it had to wait.
visual('programming-process-pipe', (stage) => {
  const W = 360, H = 308, ROOM = 8, TICKS = 36, CELL = 9, LEFT = 18, LOW = 192, STEP = 22, INK = 'stroke:none;fill:var(--text)';
  const NAMES = ['Download', 'Unpack'], RAIL = [55, 305], LANE = [236, 282];
  let pace = [2, 2], held = 3, ready = [0, 0], past = [[], []], left = 0, since = 0; // held: pieces in the pipe. ready: how far each is with its next piece. past: for each tick, whether it had to wait

  /** One moment: first the reader, then the writer. One that can't go on waits, and doesn't get further meanwhile. */
  function tick() {
    for (const i of [1, 0]) {
      ready[i] = ready[i] === 1 ? 1 : ready[i] + pace[i] / 4; // 1: it has waited
      const waits = ready[i] >= 1 && (i ? held === 0 : held === ROOM);
      if (waits) ready[i] = 1; else if (ready[i] >= 1) { held += i ? -1 : 1; ready[i] -= 1; }
      past[i].push(waits);
      past[i] = past[i].slice(-TICKS);
    }
  }
  for (let k = 0; k < TICKS; k++) tick();
  const waited = (i) => past[i].slice(-8).filter(Boolean).length;
  const waits = (i) => waited(i) > 1;
  /** Whether the faster one has come to where it waits. */
  const settled = () => pace[0] === pace[1] || waits(pace[0] > pace[1] ? 0 : 1);

  const svg = stage.svg(W, H, 'A program that writes, a pipe with room for eight pieces, and a program that reads. Below, a strip of time for each');
  const g = svg.group(), into = svg.arrow('a bold'), out = svg.arrow('b bold');
  stage.drawn(() => {
    g.clear();
    g.add('text', { x: 180, y: 18, class: 'middle' }, `pipe: ${held} of ${ROOM}`);
    g.add('rect', { x: 106, y: 28, width: 148, height: 34, rx: 8, class: held === ROOM ? 'c bold' : 'bold' });
    for (let k = 0; k < ROOM; k++) g.add('rect', { x: 234 - k * 18, y: 33, width: 16, height: 24, rx: 3, class: k < held ? 'e solid plain' : 'f dashed', style: k < held ? 'fill-opacity:.75' : 'stroke-opacity:.5' });
    [0, 1].forEach((i) => {
      const c = 'ab'[i], x = RAIL[i], y = LOW - pace[i] * STEP + STEP, stop = waits(i);
      g.add('rect', { x: i ? 274 : 2, y: 30, width: 84, height: 30, rx: 15, class: `${c} area${stop ? ' dashed' : ' bold'}` });
      g.add('text', { x: i ? 316 : 44, y: 50, class: 'middle', style: `${INK};font-size:14px;font-weight:600` }, NAMES[i]);
      g.add('text', { x: i ? 316 : 44, y: 80, class: `middle ${stop ? 'c' : ''}` }, stop ? 'has to wait' : 'works');
      g.add('path', { d: `M${x} ${LOW}V${LOW - 3 * STEP}`, class: 'grid', style: 'stroke-width:6' });
      g.add('path', { d: `M${x} ${LOW}V${y}`, class: c, style: 'stroke-width:6' });
      g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
      g.add('text', { x: x + (i ? -22 : 22), y: LOW - 3 * STEP + 5, class: i ? 'end' : '' }, 'fast');
      g.add('text', { x: x + (i ? -22 : 22), y: LOW + 5, class: i ? 'end' : '' }, 'slow');
      g.add('text', { x: LEFT, y: LANE[i] - 6, class: c }, NAMES[i]);
      past[i].forEach((w, k) => g.add('rect', { x: LEFT + k * CELL + 0.5, y: LANE[i], width: CELL - 1, height: 18, class: w ? 'c area plain' : `${c} solid plain`, style: w ? 'fill-opacity:.5' : null }));
    });
    g.add('text', { x: 180, y: 164, class: 'middle' }, 'pace');
    g.add('text', { x: W - LEFT, y: LANE[0] - 6, class: 'c end' }, 'red: waits');
    into.to(87, 45, 104, 45, 8);
    out.to(256, 45, 273, 45, 8);
  });
  const motion = stage.motion((seconds) => {
    since += seconds;
    if (since < 0.09) return;
    since = 0;
    tick();
    const ends = --left <= 0 && settled();
    if (ends) motion.rest();
    stage.update(); // whether somebody waits is seen only now
  }, { go: false, held: false });
  const set = (i, v) => {
    const p = limit(Math.round(v), 1, 4);
    if (p === pace[i]) return;
    pace[i] = p;
    ready = [0, 0];
    left = TICKS;
    if (stage.calm) for (let k = 0; k < TICKS || !settled(); k++) tick(); else motion.go();
  };
  [0, 1].forEach((i) => stage.handle({
    at: () => [RAIL[i], LOW - (pace[i] - 1) * STEP], way: 'upright', to: (x, y) => set(i, (LOW - y) / STEP + 1),
    axes: [{ label: `Pace of ${NAMES[i]}`, min: 1, max: 4, step: 1, get: () => pace[i], set: (v) => set(i, v) }],
  }));
  const go = (w, r) => () => { set(0, w); set(1, r); for (let k = 0; k < TICKS || !settled(); k++) tick(); stage.update(); };
  return {
    checks: {
      full: () => pace[0] > pace[1] && waits(0), empty: () => pace[1] > pace[0] && waits(1),
      even: () => pace[0] === 4 && pace[1] === 4 && past[0].length === TICKS && !waited(0) && !waited(1),
    },
    solve: { full: go(4, 1), empty: go(1, 4), even: go(4, 4) },
    film: {
      full: async (film) => { await film.set(0, 4); await film.set(1, 1); await film.wait(1.4); },
      empty: async (film) => { await film.set(1, 4); await film.set(0, 1); await film.wait(0.9); },
      even: async (film) => { await film.set(0, 4); await film.wait(1); },
    },
  };
});
