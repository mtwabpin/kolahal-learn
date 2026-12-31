// Recursion: a function draws a branch and calls itself twice. A finger runs it forward and back, and the open calls pile up beside the tree.
visual('programming-recursive-tree', (stage) => {
  const W = 360, H = 300, FOOT = [122, 284], MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px';
  let size = 3, turn = 28, shrink = 0.7, ran = 0; // turn: degrees to each side. shrink: how long a branch is, next to the one before
  // A small tree gets a longer trunk, so that each fills the room there is.
  const trunk = () => Math.min(120, 236 / Array.from({ length: size }, (_, k) => 0.72 ** k).reduce((a, b) => a + b, 0));
  /** Everything that happens in tree(size), in order: a call opens and draws its part, or it ends. */
  function run() {
    const events = [];
    (function tree(n, x, y, angle, length) {
      const to = [x + Math.sin(angle) * length, y - Math.cos(angle) * length], part = { n, x, y, to };
      events.push({ open: true, part });
      if (n > 0) for (const side of [-1, 1]) tree(n - 1, ...to, angle + side * turn * Math.PI / 180, length * shrink);
      events.push({ open: false, part });
    })(size, ...FOOT, 0, trunk());
    return events;
  }
  const length = () => 2 * (2 ** (size + 1) - 1);
  const openAt = (events) => { const open = []; for (const e of events.slice(0, ran)) if (e.open) open.push(e.part); else open.pop(); return open; };
  const tip = () => { const a = -turn * Math.PI / 180, l = trunk() * shrink; return [FOOT[0] + Math.sin(a) * l, FOOT[1] - trunk() - Math.cos(a) * l]; };

  const svg = stage.svg(W, H, 'A tree drawn by a function that calls itself, and a pile with the calls that are open');
  const shapes = svg.group(), pin = svg.group();
  pin.add('circle', { r: 14, class: 'e halo' });
  pin.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    shapes.clear();
    const events = run(), open = openAt(events), drawn = new Set(events.slice(0, ran).filter((e) => e.open).map((e) => e.part));
    for (const { open: opens, part } of events) {
      if (!opens) continue;
      const on = drawn.has(part), now = open.at(-1) === part;
      if (part.n === 0) shapes.add('circle', { cx: part.x, cy: part.y, r: size > 4 ? 4 : 5.5, class: on ? `${now ? 'e' : 'd'} solid` : 'grid' });
      else shapes.add('line', { x1: part.x, y1: part.y, x2: part.to[0], y2: part.to[1], class: now ? 'e' : on ? 'b' : 'grid', style: `stroke-width:${on ? 1.5 + part.n : 1.5}` });
    }
    // The pile: the newest call lies on top, and it is the one that runs.
    shapes.add('text', { x: 303, y: 248 - size * 36, class: 'middle' }, 'Open calls');
    for (let k = 0; k <= size; k++) {
      const y = 260 - k * 36, call = open[k];
      shapes.add('rect', { x: 256, y, width: 94, height: 32, rx: 7, class: !call ? 'grid dashed' : k === open.length - 1 ? 'e area bold' : 'f area' });
      if (call) shapes.add('text', { x: 303, y: y + 21, class: 'middle', style: MONO }, `tree(${call.n})`);
    }
    const [x, y] = tip();
    svg.set(pin.root, { transform: `translate(${round(x)} ${round(y)})` });
  }
  stage.drawn(draw);
  const aim = (x, y) => {
    const dx = FOOT[0] - x, dy = FOOT[1] - trunk() - y;
    turn = limit(Math.atan2(dx, dy) * 180 / Math.PI, 12, 60);
    shrink = limit(Math.hypot(dx, dy) / trunk(), 0.5, 0.72);
  };
  stage.handle({
    at: tip, to: aim,
    axes: [
      { label: 'Angle of the branches', min: 12, max: 60, step: 1, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${say(v, 0)}°` },
      { label: 'Length of a branch next to the one before', min: 0.5, max: 0.72, step: 0.01, get: () => shrink, set: (v) => { shrink = v; } },
    ],
  });
  stage.numbers(() => {
    const events = run().slice(0, ran), calls = events.filter((e) => e.open);
    const leaves = calls.filter((e) => e.part.n === 0).length;
    return `${calls.length} ${calls.length === 1 ? 'call' : 'calls'} so far | ${openAt(events).length} open | ${leaves} ${leaves === 1 ? 'leaf' : 'leaves'}`;
  });
  // A slider has one length for good, so it goes by hundredths of the run where the tree is large.
  let slide = 0;
  const FULL = 126;
  stage.slider({ label: 'Run the program', color: 'e', min: 0, max: FULL, get: () => slide, set: (v) => { slide = v; ran = Math.round(v / FULL * length()); }, say: () => (ran === 0 ? 'not started' : ran === length() ? 'at its end' : `step ${ran} of ${length()}`) });
  stage.stepper({ label: 'n in the first call', min: 1, max: 5, get: () => size, set: (v) => { size = v; slide = ran = 0; } });
  const set = (n, steps) => () => { size = n; ran = steps ?? length(); slide = Math.round(ran / length() * FULL); stage.update(); };
  return {
    checks: {
      high: () => size === 3 && openAt(run()).length === 4,
      end: () => size === 3 && ran === length(),
      leaves: () => size === 5 && ran === length(),
    },
    solve: { high: set(3, 4), end: set(3), leaves: set(5) },
  };
});
