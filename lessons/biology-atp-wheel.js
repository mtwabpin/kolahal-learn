// ATP as a wheel: eight molecules go round. At the left food puts a third phosphate on each, at the right it comes off and the energy
// lifts a weight. A finger turns the wheel. Without food nothing is loaded again, and after half a turn all are empty.
visual('biology-atp-wheel', (stage) => {
  const W = 360, H = 320, CX = 172, CY = 168, R = 82, N = 8, GRIP = 124, LOAD = 16;
  // The angle turned so far, which of them are loaded, and how many have been used, with food and in all.
  let turned = 0, loaded = Array(N).fill(true), used = 0, food = 0, steps = 0, dry = 0;

  // ---- The wheel ----

  /** Where molecule i is: 0 at the right, going on clockwise. They stand halfway between the two stations when the wheel is at 0. */
  const angle = (i) => ((i + 0.5) / N * TAU + turned) % TAU;
  function turnTo(to) {
    // Only forwards, and one by one past the stations.
    while (turned < to - 1e-9) {
      const next = Math.min(to, (steps + 0.5) / N * TAU);
      turned = next;
      if (turned < (steps + 0.5) / N * TAU - 1e-9) break;
      // One is at the right now, and one at the left.
      const right = ((N - 1 - steps) % N + N) % N, left = (right + N / 2) % N;
      if (loaded[right]) { loaded[right] = false; used++; }
      if (food === 0) loaded[left] = true; else dry++;
      steps++;
    }
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A wheel with eight ATP molecules between food at the left and work at the right');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f', style: 'stroke-width:3;stroke-opacity:.5' });
  svg.add('circle', { cx: CX, cy: CY, r: GRIP, class: 'e dashed', style: 'stroke-opacity:.7' });
  // Left: food. Right: the weight on its rope.
  const plate = svg.group();
  svg.add('text', { x: 8, y: 238, class: 'd' }, 'food');
  svg.add('text', { x: 352, y: 304, class: 'end' }, 'the work');
  const rope = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' }), weight = svg.add('path', { class: 'f', style: mix(45) });
  svg.add('path', { d: 'M322 16H352M337 16V24', style: 'stroke:var(--text);stroke-width:3' });
  svg.add('circle', { cx: 337, cy: 32, r: 9, style: 'stroke:var(--text);stroke-width:2.5' });
  const spokes = svg.add('path', { class: 'f', style: 'stroke-opacity:.35' }), parts = svg.group(), sparks = svg.group();
  const turn = svg.arrow('e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('text', { x: CX, y: CY - 2, class: 'middle' }, 'loaded: ATP');
  svg.add('text', { x: CX, y: CY + 16, class: 'middle' }, 'empty: ADP');
  /** The body of the molecule, with two phosphates, or three when it is loaded. */
  function molecule(x, y, full, a) {
    const g = parts.group({ transform: `translate(${x} ${y}) rotate(${a * 360 / TAU})` });
    g.add('path', { d: 'M-11 0H12', class: 'a bold' });
    g.add('rect', { x: -23, y: -8, width: 16, height: 16, rx: 4, class: 'a', style: mix(45) });
    for (const k of [0, 1]) g.add('circle', { cx: k * 11, cy: 0, r: 5.5, class: 'b', style: mix(35) });
    if (full) { g.add('path', { d: 'M17 0h3', class: 'c bold' }); g.add('circle', { cx: 24, cy: 0, r: 7, class: 'c solid' }); }
  }
  function draw() {
    parts.clear();
    let d = '';
    for (let i = 0; i < N; i++) {
      const a = angle(i), x = CX + R * Math.cos(a), y = CY + R * Math.sin(a);
      d += `M${CX + 52 * Math.cos(a)} ${CY + 52 * Math.sin(a)}L${CX + (R - 26) * Math.cos(a)} ${CY + (R - 26) * Math.sin(a)}`;
      molecule(x, y, loaded[i], a);
    }
    svg.set(spokes, { d });
    const g = -TAU / 4 + turned, p = [CX + GRIP * Math.cos(g), CY + GRIP * Math.sin(g)];
    for (const e of [halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
    if (turned < 0.3) turn.to(p[0] + 20, p[1] + 2, p[0] + 52, p[1] + 14); else turn.show(false);
    // Sixteen lift the weight to the top. Then the next one hangs below.
    const h = used && used % LOAD === 0 ? LOAD : used % LOAD, y = 268 - h * 12.5;
    svg.set(rope, { d: `M346 32V${y}M328 33L296 160` });
    svg.set(weight, { d: `M340 ${y}h12l6 22h-24Z` });
    plate.clear();
    for (let k = 0; k < 6; k++) {
      const x = 16 + (k % 2) * 16 + (Math.floor(k / 2) % 2) * 7, y0 = 206 - Math.floor(k / 2) * 14;
      if (food === 0) plate.add('path', { d: `M${x + 7} ${y0}l-3.5 6h-7l-3.5 -6l3.5 -6h7Z`, class: 'd solid', style: 'stroke:var(--card);stroke-width:1' });
    }
    plate.add('path', { d: 'M4 220H48', class: 'd bold' });
    if (food) plate.add('text', { x: 6, y: 206, class: 'd' }, 'empty');
  }
  stage.drawn(draw);
  stage.numbers(() => `loaded now: **${loaded.filter(Boolean).length}** of ${N} | used so far: **${used}**`);
  // The way a finger goes round: the nearest turn on from here, and never back.
  const follow = (x, y) => {
    let by = (Math.atan2(y - CY, x - CX) + TAU / 4 - turned) % TAU;
    if (by < -TAU / 2) by += TAU;
    if (by > 0 && by < TAU / 3) turnTo(turned + by);
  };
  stage.handle({
    at: () => { const g = -TAU / 4 + turned; return [CX + GRIP * Math.cos(g), CY + GRIP * Math.sin(g)]; }, to: follow,
    axes: [{ label: 'Turn the wheel, in eighths', min: 0, max: 400, step: 1, get: () => Math.round(turned / TAU * N), set: (v) => turnTo(v / N * TAU), say: (v) => `${say(v / N, 2)} turns` }],
  });
  stage.choice({ label: 'Food', options: ['With food', 'Without food'], get: () => food, set: (i) => { food = i; dry = 0; } });
  const go = (f, by) => () => { if (food !== f) dry = 0; food = f; turnTo(turned + by * TAU); stage.update(); };
  return {
    checks: { lift: () => used >= LOAD && !food, empty: () => food === 1 && dry >= 6 && !loaded.some(Boolean), again: () => food === 0 && loaded.every(Boolean) === false && loaded.filter(Boolean).length >= 4 && used > LOAD },
    solve: { lift: go(0, 1.95), empty: go(1, 1), again: go(0, 1) },
  };
});
