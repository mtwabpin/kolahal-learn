// Volume by pouring: a cone and a half ball as cups, and a cylinder as wide and as high as they are.
visual('math-pouring-cups', (stage) => {
  const R = 66, FLAT = 13, GLASS = [92, 206], HOME = [272, 96]; // the middle of the upper rim of the glass and of the cup
  const CUPS = [{ name: 'Cone', part: 1 / 3 }, { name: 'Half ball', part: 2 / 3 }];
  let cup = 0, at = [...HOME], full = true, level = 0, poured = [];
  let shown = 0, left = 1; // what is seen of the level and of the water in the cup, on its way to what they are
  const over = () => Math.abs(at[0] - GLASS[0]) < 34, fits = () => level + CUPS[cup].part <= 1 + 1e-9;
  function move(x, y) {
    at = [limit(x, 80, 280), limit(y, 60, 112)];
    if (full && over() && fits()) { full = false; level += CUPS[cup].part; poured.push(level); }
    // Under the tap it is filled again.
    if (!full && at[0] > 232) full = true;
  }
  /** How high the water stands in a cup, as a part of its height, for a part of its volume. */
  function height(part) {
    if (cup === 0) return Math.cbrt(part);
    let [low, high] = [0, 1]; // for a half ball the volume up to h is (3h² − h³) / 2
    for (let i = 0; i < 24; i++) { const h = (low + high) / 2; if ((3 * h * h - h ** 3) / 2 < part) low = h; else high = h; }
    return (low + high) / 2;
  }
  /** How wide it is there. */
  const width = (h) => (cup === 0 ? h : Math.sqrt(Math.max(0, 1 - (1 - h) ** 2)));

  const svg = stage.svg(360, 300, 'A glass in the shape of a cylinder, and a cup that is filled at a tap and emptied into the glass');
  // The tap over the cup's place.
  svg.add('path', { d: 'M356 14H282Q266 14 266 30V40H278V32Q278 26 284 26H356', style: 'fill:var(--line)' });
  const stream = svg.add('line', { class: 'a heavy' }), inGlass = svg.add('path', { class: 'a area plain' }), surface = svg.add('ellipse', { cx: GLASS[0], ry: FLAT, class: 'a area' });
  const marks = svg.group();
  svg.add('path', { d: `M${GLASS[0] - R} ${GLASS[1]}v${R}a${R} ${FLAT} 0 0 0 ${2 * R} 0v${-R}`, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('ellipse', { cx: GLASS[0], cy: GLASS[1], rx: R, ry: FLAT, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('path', { d: `M${GLASS[0] + R + 14} ${GLASS[1]}v${R}m-4 0h8m-8 ${-R}h8`, class: 'c' });
  svg.add('text', { x: GLASS[0] + R + 23, y: GLASS[1] + R / 2 + 5, class: 'c strong' }, 'r');
  svg.add('line', { x1: GLASS[0], x2: GLASS[0] + R, y1: GLASS[1], y2: GLASS[1], class: 'c' });
  svg.add('text', { x: GLASS[0] + R / 2, y: GLASS[1] - 17, class: 'c strong middle' }, 'r');
  const holder = svg.group(), water = holder.add('path', { class: 'a area plain' }), top = holder.add('ellipse', { ry: FLAT, class: 'a area' });
  const wall = holder.add('path', { class: 'b bold' });
  holder.add('ellipse', { rx: R, ry: FLAT, class: 'b bold' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const now = svg.add('text', { x: 212, y: 262, class: 'a strong' });
  const words = (v) => (v < 0.01 ? 'empty' : v > 0.99 ? 'full' : v < 0.5 ? '1/3 full' : '2/3 full');
  function draw() {
    if (stage.calm) [shown, left] = [level, full ? 1 : 0];
    const y = GLASS[1] + R * (1 - shown), foot = GLASS[1] + R;
    svg.set(inGlass, { d: shown > 0.005 ? `M${GLASS[0] - R} ${y}V${foot}a${R} ${FLAT} 0 0 0 ${2 * R} 0V${y}A${R} ${FLAT} 0 0 1 ${GLASS[0] - R} ${y}Z` : '' });
    svg.set(surface, { cy: y, rx: R });
    svg.show(surface, shown > 0.005);
    marks.clear();
    for (const v of poured.slice(0, -1)) marks.add('path', { d: `M${GLASS[0] - R} ${GLASS[1] + R * (1 - v)}a${R} ${FLAT} 0 0 0 ${2 * R} 0`, class: 'a dashed' });
    svg.set(holder.root, { transform: `translate(${round(at[0], 1)} ${round(at[1], 1)})` });
    svg.set(wall, { d: cup === 0 ? `M${-R} 0L0 ${R}L${R} 0` : `M${-R} 0A${R} ${R} 0 0 0 ${R} 0` });
    const h = height(left), w = R * width(h), k = R * (1 - h);
    svg.set(water, { d: left > 0.005 ? `M${-w} ${k}${cup === 0 ? `L0 ${R}L${w} ${k}` : `A${R} ${R} 0 0 0 ${w} ${k}`}A${w} ${FLAT * w / R} 0 0 1 ${-w} ${k}Z` : '' });
    svg.set(top, { cy: k, rx: w, ry: FLAT * w / R });
    svg.show(top, left > 0.005);
    // Water runs from the cup into the glass, or from the tap into the cup.
    const down = level - shown > 0.01, up = full && left < 0.99;
    svg.show(stream, down || up);
    if (down) svg.set(stream, { x1: at[0], x2: at[0], y1: at[1] + R, y2: y });
    else if (up) svg.set(stream, { x1: 272, x2: 272, y1: 42, y2: at[1] + k });
    svg.set(grip.root, { transform: `translate(${round(at[0], 1)} ${round(at[1] + 30, 1)})` });
    svg.set(now, {}, `Glass: ${words(level)}`);
  }
  const run = stage.motion((s) => {
    const near = (v, to) => (Math.abs(to - v) < s * 0.7 ? to : v + Math.sign(to - v) * s * 0.7);
    [shown, left] = [near(shown, level), near(left, full ? 1 : 0)];
    draw();
    if (shown === level && left === (full ? 1 : 0)) run.rest();
  }, { go: false, held: false });
  const flow = () => { if (!stage.calm) run.go(); };
  stage.drawn(draw);
  stage.numbers(() => (full && over() && !fits() ? 'There is no room for this cup. Empty the glass, or take another cup' : full ? 'Pull the full cup over the glass' : 'Pull the empty cup back under the tap'));
  const pull = (x, y) => { move(x, y); flow(); };
  stage.handle({
    at: () => [at[0], at[1] + 30], to: (x, y) => pull(x, y - 30),
    axes: [{ label: 'The cup, from the glass to the tap', min: 80, max: 280, step: 10, get: () => at[0], set: (v) => pull(v, at[1]), say: () => `glass ${words(level)}, cup ${full ? 'full' : 'empty'}` }],
  });
  const empty = () => { level = 0; poured = []; shown = 0; };
  const choose = (i) => { if (i === cup) return; cup = i; at = [...HOME]; full = true; left = 1; };
  stage.choice({ label: 'The cup', options: CUPS.map(({ name }) => name), get: () => cup, set: choose });
  stage.buttons([['Empty the glass', empty]]);
  /** Pours the cups of a list one after another, as a finger would. */
  const pour = (...list) => () => { empty(); for (const i of list) { choose(i); pull(...HOME); pull(GLASS[0], 90); } pull(...HOME); stage.update(); };
  /** One cup in the film: over to the glass and back. */
  const carry = async (film) => { const [from, to] = [[HOME[0], HOME[1] + 30], [GLASS[0], HOME[1] + 30]]; await film.move(from, to, 1); await film.move(to, from, 1.4); };
  return {
    checks: { cones: () => level > 0.99 && cup === 0 && poured.length === 3, ball: () => poured.length === 1 && level > 0.6, both: () => level > 0.99 && poured.length === 2 },
    solve: { cones: pour(0, 0, 0), ball: pour(1), both: pour(1, 0) },
    film: {
      cones: async (film) => { for (let i = 0; i < 3; i++) await carry(film); },
      ball: async (film) => { await film.press('Empty the glass'); await film.press('Half ball'); await carry(film); },
      both: async (film) => { await film.press('Cone'); await carry(film); },
    },
  };
});
