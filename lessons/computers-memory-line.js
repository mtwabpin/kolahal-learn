// Eight reads as a comb over the memory: its last tooth is pulled, and the lines of 64 bytes that it touches are fetched, each of them whole.
visual('computers-memory-line', (stage) => {
  const W = 360, H = 250, LEFT = 14, READS = 8, LINE = 8, LINES = 9, CELLS = LINE * LINES, U = (W - 2 * LEFT) / CELLS, TOP = 78, TALL = 28, TRIP = 100, MOST = 9, INK = 'stroke:none;fill:var(--text)';
  let step = 4, first = 0;

  // ---- What is fetched ----

  const places = () => Array.from({ length: READS }, (_, k) => first + k * step);
  /** Every read: whether its line was there already, and how long it took, in reads from the cache. */
  function work() {
    const inside = new Set();
    return places().map((p) => { const line = Math.floor(p / LINE), miss = !inside.has(line); inside.add(line); return { p, line, miss, time: (miss ? TRIP : 0) + 1 }; });
  }
  const trips = () => work().filter((r) => r.miss).length;

  // ---- The picture ----

  const X = (cell) => LEFT + cell * U, mid = (cell) => X(cell) + U / 2;
  const svg = stage.svg(W, H, 'The memory as a strip of 72 numbers in lines of 8, a comb with 8 teeth that reads from it, and the time it takes'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const all = work(), got = new Set(all.map((r) => r.line)), at = places(), last = at.at(-1);
    g.add('text', { x: LEFT, y: 16, class: 'strong' }, 'Eight reads in the memory');
    for (let l = 0; l < LINES; l++) g.add('rect', { x: X(l * LINE) + 1, y: TOP, width: LINE * U - 2, height: TALL, rx: 4, class: got.has(l) ? 'b area bold' : 'f' });
    for (let c = 0; c < CELLS; c++) if (c % LINE) g.add('path', { d: `M${X(c)} ${TOP + 9}v${TALL - 18}`, class: 'f', style: 'stroke-opacity:.55' });
    for (const p of at) {
      g.add('rect', { x: X(p) + 0.4, y: TOP + 2, width: U - 0.8, height: TALL - 4, rx: 1.5, class: 'a solid plain' });
      g.add('path', { d: `M${mid(p)} 44V${TOP + 2}`, class: 'a bold' });
    }
    g.add('path', { d: `M${mid(first)} 44H${mid(last)}`, class: 'a heavy' });
    g.add('path', { d: `M${mid(first)} ${TOP + TALL}V134`, class: 'e' });
    for (const [x, y, c] of [[mid(last), 44, 'a'], [mid(first), 134, 'e']]) {
      g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    }
    g.add('text', { x: LEFT, y: 180, class: 'strong' }, 'Time');
    g.add('text', { x: W - LEFT, y: 180, class: 'c end' }, 'red: waits for the memory');
    const unit = (W - 2 * LEFT) / (READS * (TRIP + 1));
    g.add('rect', { x: LEFT, y: 190, width: W - 2 * LEFT, height: 26, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
    let t = 0;
    for (const r of all) {
      if (r.miss) g.add('rect', { x: LEFT + t * unit + 0.8, y: 190, width: TRIP * unit - 1.6, height: 26, rx: 3, class: 'c area' });
      t += r.time;
    }
    g.add('text', { x: LEFT, y: 238, class: 'b' }, `fetched: ${got.size * LINE} numbers`);
    g.add('text', { x: W - LEFT, y: 238, class: 'a end' }, 'used: 8');
  });

  // ---- What can be moved ----

  const room = () => CELLS - 1 - (READS - 1) * step;
  const setStep = (v) => { step = limit(Math.round(v), 1, MOST); first = limit(first, 0, room()); };
  const setFirst = (v) => { first = limit(Math.round(v), 0, room()); };
  stage.handle({
    at: () => [mid(first + 7 * step), 44], way: 'sideways', to: (x) => setStep((x - mid(first)) / U / (READS - 1)),
    axes: [{ label: 'Step from one read to the next, in numbers', min: 1, max: MOST, step: 1, get: () => step, set: setStep }],
  });
  stage.handle({
    at: () => [mid(first), 134], way: 'sideways', to: (x) => setFirst((x - LEFT - U / 2) / U),
    axes: [{ label: 'Place of the first read', min: 0, max: CELLS - READS, step: 1, get: () => first, set: setFirst }],
  });
  stage.numbers(() => `Reads **8** | [c:trips to the memory] **${trips()}**`);
  const go = (s, f) => () => { [step, first] = [s, f]; stage.update(); };
  return {
    checks: { one: () => step === 1 && trips() === 1, every: () => trips() === READS, edge: () => step === 1 && trips() === 2 },
    solve: { one: go(1, 0), every: go(8, 0), edge: go(1, 4) },
  };
});
