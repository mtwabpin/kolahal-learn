// A pipeline: the work on an instruction is cut into pieces, and each piece has an instruction of its own. A finger moves the cuts: the longest piece sets the clock.
visual('computers-fast-pipeline', (stage) => {
  const W = 360, H = 306, LEFT = 14, WIDE = W - 2 * LEFT, WORK = 600, KEEP = 20, SPAN = 3000, MOST = 4, LEAST = 100, INK = 'stroke:none;fill:var(--text)';
  // In picoseconds. WORK: all of the work on an instruction. KEEP: what it takes to keep the result of a piece for the next one. LEAST: the shortest piece, so that two cuts can be held apart.
  const COLORS = ['a', 'b', 'd', 'e', 'f'];
  let cuts = [200], at = SPAN; // at: how far the time has come

  // ---- The times ----

  const pieces = () => [...cuts, WORK].map((c, i) => c - (cuts[i - 1] ?? 0));
  const clock = () => Math.max(...pieces()) + KEEP;
  const one = () => pieces().length * clock(); // one instruction, from its first piece to its last
  /** Instruction j, from 0, begins at j ticks and leaves the last piece after as many more as there are pieces. */
  const begins = (j) => j * clock(), ends = (j) => begins(j) + one();
  const finished = (t) => Math.max(0, Math.floor((t - one()) / clock() + 1e-9) + 1);
  /** Puts the cuts at places that leave each piece long enough. */
  function room() {
    cuts.sort((a, b) => a - b);
    cuts.forEach((c, i) => { cuts[i] = Math.max(c, (cuts[i - 1] ?? 0) + LEAST); });
    for (let i = cuts.length - 1; i >= 0; i--) cuts[i] = Math.min(cuts[i], (cuts[i + 1] ?? WORK) - LEAST);
  }
  function setCount(n) {
    while (cuts.length < n) { const p = pieces(), i = p.indexOf(Math.max(...p)); cuts.push((cuts[i - 1] ?? 0) + snap(p[i] / 2, 10)); room(); }
    while (cuts.length > n) { const p = pieces(), both = cuts.map((_, i) => p[i] + p[i + 1]); cuts.splice(both.indexOf(Math.min(...both)), 1); }
    at = SPAN;
  }

  // ---- The picture ----

  const X = (ps) => LEFT + ps / WORK * WIDE, T = (ps) => LEFT + ps / SPAN * WIDE, BAR = 52, DOT = 112, GRAPH = 166, FOOT = 284;
  const svg = stage.svg(W, H, 'The work on an instruction as a long strip with cuts, and below it the instructions of 3000 picoseconds, each as a row of its pieces');
  const g = svg.group(), dots = svg.group();
  stage.drawn(() => {
    g.clear();
    dots.clear();
    const p = pieces(), c = clock(), longest = Math.max(...p), now = Math.min(at, SPAN - 1);
    g.add('text', { x: LEFT, y: 18, style: INK }, 'Work on one instruction, in picoseconds');
    p.forEach((ps, i) => {
      const x = X(cuts[i - 1] ?? 0), w = ps / WORK * WIDE, who = Math.floor(now / c) - i + 1;
      g.add('text', { x: x + w / 2, y: 40, class: `middle ${ps === longest ? 'c strong' : ''}` }, ps);
      g.add('rect', { x: x + 2, y: BAR - 4, width: w - 4, height: 40, rx: 8, class: `${COLORS[i]} area` });
      if (who > 0) g.add('text', { x: x + w / 2, y: BAR + 22, class: 'middle strong', style: INK }, `#${who}`);
    });
    cuts.forEach((cut) => {
      g.add('path', { d: `M${X(cut)} ${BAR - 8}V${DOT - 8}`, class: 'bold', style: 'stroke:var(--text)' });
      dots.add('circle', { cx: X(cut), cy: DOT, r: 14, class: 'e halo' });
      dots.add('circle', { cx: X(cut), cy: DOT, r: 8, class: 'e grip' });
    });
    g.add('text', { x: LEFT, y: 154, style: INK }, 'The instructions, one below the other');
    // As many rows as begin in this time, each as thin as they need to be.
    const rows = Math.ceil(SPAN / c), tall = Math.min(22, (FOOT - GRAPH) / rows);
    for (let j = 0; j < rows; j++) {
      p.forEach((_, i) => {
        const from = begins(j) + i * c, to = Math.min(from + c, at);
        if (to <= from) return;
        g.add('rect', { x: T(from) + 0.4, y: GRAPH + j * tall + 0.5, width: Math.max(0.5, T(to) - T(from) - 0.8), height: Math.max(1, tall - 1), rx: 1.5, class: `${COLORS[i]} solid plain`, style: 'fill-opacity:.75' });
      });
    }
    g.add('path', { d: `M${LEFT} ${GRAPH - 2}V${FOOT}H${W - LEFT}`, class: 'axis' });
    if (at < SPAN) g.add('path', { d: `M${T(at)} ${GRAPH - 2}V${FOOT}`, class: 'bold', style: 'stroke:var(--text)' });
    g.add('text', { x: LEFT, y: 301 }, '0');
    g.add('text', { x: W - LEFT, y: 301, class: 'end' }, '3000 ps');
  });
  const motion = stage.motion((seconds) => {
    at = Math.min(SPAN, at + seconds * 480);
    if (at >= SPAN) { motion.rest(); stage.update(); } else stage.draw();
  }, { go: false, held: false });
  const move = (i, v) => { cuts[i] = limit(snap(v, 10), (cuts[i - 1] ?? 0) + LEAST, (cuts[i + 1] ?? WORK) - LEAST); at = SPAN; };
  const handles = Array.from({ length: MOST }, (_, i) => stage.handle({
    at: () => [X(cuts[i] ?? 0), DOT], way: 'sideways', to: (x) => { if (i < cuts.length) move(i, (x - LEFT) / WIDE * WORK); },
    axes: [{ label: `Cut ${i + 1}, in picoseconds from the left`, min: 0, max: WORK, step: 10, get: () => cuts[i] ?? 0, set: (v) => { if (i < cuts.length) move(i, v); } }],
  }));
  const settle = stage.draw;
  stage.draw = () => { handles.forEach((h, i) => h.show(i < cuts.length)); settle(); };
  stage.draw();
  stage.numbers(() => `one tick **${clock()} ps** | one instruction ${one()} ps | in 3000 ps **${finished(SPAN)}** finished`);
  stage.stepper({ label: 'Cuts', min: 0, max: MOST, get: () => cuts.length, set: setCount });
  stage.buttons([['Run it slowly', () => { if (!stage.calm) { at = 0; motion.go(); } }]]);
  const go = (list) => () => { cuts = [...list]; at = SPAN; stage.update(); };
  const still = () => !stage.held && !motion.on;
  return {
    checks: { half: () => still() && cuts.length === 1 && clock() === 320, five: () => still() && cuts.length === 4 && clock() <= 150, none: () => still() && !cuts.length },
    solve: { half: go([300]), five: go([120, 240, 360, 480]), none: go([]) },
    film: {
      half: async (film) => { await film.set(0, 300); },
      five: async (film) => { await film.set(4, 4); for (const i of [3, 2, 1, 0]) await film.set(i, (i + 1) * 120); await film.press('Run it slowly', 3); },
      none: async (film) => { await film.set(4, 0); await film.wait(0.4); },
    },
  };
});
