// Two cores count, each its own counter. A and B are pulled along two lines of memory, and a line that holds both has to go to and fro between the cores.
visual('computers-memory-two-cores', (stage) => {
  const W = 360, H = 318, LEFT = 14, LINE = 8, CELL = 20, GAP = 12, MEM = 158, TALL = 26, ADDS = 6, CARRY = 6, INK = 'stroke:none;fill:var(--text)';
  const at = [0, 1];
  let plan = [], total = 0, head = 0;

  // ---- What happens ----

  const line = (i) => Math.floor(at[i] / LINE), same = () => line(0) === line(1);
  /** All that the two cores do: { i, from, kind, until }. To add, a core needs the line for itself. In the same line they take turns, as each asks for it again at once. */
  function work() {
    plan = [];
    if (same()) {
      let t = 0;
      for (let k = 0; k < 2 * ADDS; k++) { plan.push({ i: k % 2, kind: 'wait', from: k < 2 ? 0 : plan.filter((e) => e.i === k % 2).at(-1).until, until: t + CARRY, moved: t }, { i: k % 2, kind: 'add', from: t + CARRY, until: t + CARRY + 1 }); t += CARRY + 1; }
    } else for (const i of [0, 1]) {
      plan.push({ i, kind: 'wait', from: 0, until: CARRY, moved: 0 });
      for (let k = 0; k < ADDS; k++) plan.push({ i, kind: 'add', from: CARRY + k, until: CARRY + k + 1 });
    }
    total = Math.max(...plan.map((e) => e.until));
  }
  const handed = () => plan.filter((e) => e.kind === 'wait').length - (same() ? 1 : 2);
  work();
  head = total;

  // ---- The picture ----

  const X = (c) => LEFT + c * CELL + (c >= LINE ? GAP : 0), HOME = [LEFT, LEFT + LINE * CELL + GAP], T = (W - 2 * LEFT - 20) / (2 * ADDS * (CARRY + 1));
  const svg = stage.svg(W, H, 'Two cores with a cache each, two lines of memory with the counters A and B, and the time each core works and waits'), g = svg.group();
  /** A line with its eight places, and the counters that lie in it. */
  const strip = (l, x, y, c, empty) => {
    g.add('rect', { x, y, width: LINE * CELL, height: TALL, rx: 5, class: c });
    for (let k = 1; k < LINE; k++) g.add('path', { d: `M${x + k * CELL} ${y + 8}v${TALL - 16}`, class: 'f', style: 'stroke-opacity:.6' });
    at.forEach((p, i) => {
      if (empty || Math.floor(p / LINE) !== l) return;
      g.add('rect', { x: x + (p % LINE) * CELL + 1, y: y + 2, width: CELL - 2, height: TALL - 4, rx: 4, class: `${'ab'[i]} solid plain` });
      g.add('text', { x: x + (p % LINE) * CELL + CELL / 2, y: y + 18, class: 'on middle strong' }, 'AB'[i]);
    });
  };
  stage.drawn(() => {
    g.clear();
    const count = [0, 1].map((i) => plan.filter((e) => e.i === i && e.kind === 'add' && e.until <= head + 1e-6).length);
    [0, 1].forEach((i) => {
      g.add('rect', { x: HOME[i] - 6, y: 6, width: LINE * CELL + 12, height: 76, rx: 10, class: `${'ab'[i]}` });
      g.add('text', { x: HOME[i], y: 26, class: `${'ab'[i]} strong` }, `Core ${'AB'[i]}`);
      g.add('text', { x: HOME[i] + LINE * CELL, y: 26, class: 'end', style: INK }, `${'AB'[i]} = ${count[i]}`);
      g.add('rect', { x: HOME[i], y: 44, width: LINE * CELL, height: TALL, rx: 5, class: 'f dashed', style: 'stroke-opacity:.6' });
    });
    // Where the lines are at this time: in a cache, or on the way to one.
    for (const l of new Set([line(0), line(1)])) {
      const way = plan.filter((e) => e.kind === 'wait' && line(e.i) === l && e.moved <= head).at(-1), k = limit((head - way.moved) / CARRY, 0, 1), before = same() && way.moved ? [HOME[1 - way.i], 44] : [X(l * LINE), MEM];
      strip(l, before[0] + (HOME[way.i] - before[0]) * k, before[1] + (44 - before[1]) * k, 'e area bold', k < 1 && before[1] !== 44); // without letters where it comes past other words
    }
    g.add('text', { x: LEFT, y: 104, class: 'strong' }, 'Memory, two lines');
    for (const l of [0, 1]) strip(l, X(l * LINE), MEM, 'f');
    [[X(at[0]) + CELL / 2, 130, 'a', MEM], [X(at[1]) + CELL / 2, 212, 'b', MEM + TALL]].forEach(([x, y, c, edge]) => {
      g.add('path', { d: `M${x} ${y}V${edge}`, class: c });
      g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    });
    g.add('text', { x: LEFT, y: 252, class: 'strong' }, 'Time');
    g.add('text', { x: W - LEFT, y: 252, class: 'c end' }, 'red: waits for the line');
    [0, 1].forEach((i) => {
      const y = 262 + i * 24, x0 = LEFT + 20;
      g.add('text', { x: LEFT, y: y + 14, class: `${'ab'[i]} strong` }, 'AB'[i]);
      g.add('rect', { x: x0, y, width: W - LEFT - x0, height: 18, rx: 3, class: 'f dashed', style: 'stroke-opacity:.5' });
      for (const e of plan) if (e.i === i && e.from < head) g.add('rect', { x: x0 + e.from * T, y, width: (Math.min(e.until, head) - e.from) * T, height: 18, rx: 1, class: e.kind === 'add' ? `${'ab'[i]} solid plain` : 'c area plain' });
    });
  });

  // ---- What can be moved ----

  const motion = stage.motion((seconds) => {
    if (head < total) head = Math.min(total, head + seconds * 14); else motion.rest();
    stage.draw();
  }, { go: false, held: false });
  if (!stage.calm) { head = 0; motion.go(); }
  const set = (i) => (v) => {
    let p = limit(Math.round(v), 0, 2 * LINE - 1);
    if (p === at[1 - i]) p += p > at[i] && p < 2 * LINE - 1 ? 1 : p > 0 ? -1 : 1; // never both in one place
    if (p === at[i]) return;
    at[i] = p;
    work();
    head = stage.calm ? total : 0;
    if (!stage.calm) motion.go();
  };
  const cell = (x) => (x - LEFT - (x > X(LINE) - GAP / 2 ? GAP : 0)) / CELL - 0.5;
  [130, 212].forEach((y, i) => stage.handle({
    at: () => [X(at[i]) + CELL / 2, y], way: 'sideways', to: (x) => set(i)(cell(x)),
    axes: [{ label: `Place of counter ${'AB'[i]}`, min: 1, max: 2 * LINE, step: 1, get: () => at[i] + 1, set: (v) => set(i)(v - 1) }],
  }));
  stage.numbers(() => `Each adds 1, **6** times | [c:handed over] **${handed()}** times`);
  const go = (a, b) => () => { [at[0], at[1]] = [a, b]; work(); head = total; stage.update(); };
  return {
    checks: { far: () => same() && Math.abs(at[0] - at[1]) === LINE - 1, apart: () => !same(), border: () => !same() && Math.abs(at[0] - at[1]) === 1 },
    solve: { far: go(0, 7), apart: go(0, 12), border: go(7, 8) },
    film: {
      far: async (film) => { await film.set(1, 8); await film.wait(3); },
      apart: async (film) => { await film.set(1, 13); await film.wait(1.2); },
      border: async (film) => { await film.set(1, 9); await film.set(0, 8); await film.wait(1.2); },
    },
  };
});
