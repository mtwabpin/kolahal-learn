// A part in a mold of two halves that open up and down. Where a line straight up meets the part twice, steel is caught in between.
visual('engineering-parts-mold', (stage) => {
  const CX = 180, CY = 146, BOX = [72, 288, 68, 224], FAR = 56;
  let shape = 0, turned = 0, lip = 22, pull = 0;
  // Outlines around the middle, y down. The flanges of the I get thinner toward their ends, as molded parts do.
  const SHAPES = [
    () => [[-46, -48], [46, -48], [46, -40], [7, -34], [7, 34], [46, 40], [46, 48], [-46, 48], [-46, 40], [-7, 34], [-7, -34], [-46, -40]],
    () => (lip ? [[-52, -36], [-52 + 13 + lip, -36], [-52 + 13 + lip, -24], [-38, -24], [-38, 24], [38, 24], [38, -24], [39 - lip, -24], [39 - lip, -36], [52, -36], [52, 38], [-52, 38]]
      : [[-52, -36], [-42, -36], [-38, 24], [38, 24], [42, -36], [52, -36], [52, 38], [-52, 38]]),
  ];
  const corners = () => { const a = turned * TAU / 360, c = Math.cos(a), s = Math.sin(a); return SHAPES[shape]().map(([x, y]) => [CX + x * c - y * s, CY + x * s + y * c]); };
  /** For each upright line, where it is inside the part: [[from, to], …]. */
  function lines() {
    const p = corners(), out = [];
    for (let x = BOX[0] + 0.53; x < BOX[1]; x += 1.5) {
      const ys = [];
      p.forEach(([a, b], i) => { const [u, v] = p[(i + 1) % p.length]; if (a > x !== u > x) ys.push(b + (v - b) * (x - a) / (u - a)); });
      ys.sort((a, b) => a - b);
      out.push([x, ys]);
    }
    return out;
  }
  /** The area of steel between two pieces of the part. Less than a hair doesn't count. */
  const caught = (all = lines()) => { let sum = 0; for (const [, ys] of all) for (let i = 1; i + 1 < ys.length; i += 2) if (ys[i + 1] - ys[i] > 0.5) sum += (ys[i + 1] - ys[i]) * 1.5; return sum > 12 ? sum : 0; };
  const open = () => (caught() ? Math.min(pull, 7) : pull);

  const svg = stage.svg(360, 292, 'A mold of two steel halves with a plastic part between them, cut open');
  const halves = [0, 1].map(() => svg.add('path', { class: 'f', style: 'fill:var(--c);fill-opacity:.3' })), steel = svg.add('path', { class: 'c', style: 'stroke-width:1.9' });
  const part = svg.add('path', { class: 'b bold', style: 'fill:var(--c);fill-opacity:.75' });
  const arrows = [0, 1].map(() => svg.arrow('f bold')), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const all = lines(), o = open(), stuck = caught(all), filled = all.filter(([, ys]) => ys.length);
    const edge = (k) => all.map(([x, ys]) => `${round(x, 1)} ${round(ys.length ? (k ? ys.at(-1) : ys[0]) : CY, 1)}`).join('L');
    svg.set(halves[0], { d: `M${BOX[0]} ${BOX[2]}L${edge(0)}L${BOX[1]} ${BOX[2]}Z`, transform: `translate(0 ${-o})` });
    svg.set(halves[1], { d: `M${BOX[0]} ${BOX[3]}L${edge(1)}L${BOX[1]} ${BOX[3]}Z`, transform: `translate(0 ${o})` });
    svg.set(part, { d: `M${corners().map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    let d = '';
    if (stuck) for (const [x, ys] of filled) for (let i = 1; i + 1 < ys.length; i += 2) if (ys[i + 1] - ys[i] > 0.5) d += `M${round(x, 1)} ${round(ys[i], 1)}V${round(ys[i + 1], 1)}`;
    svg.set(steel, { d: d || 'M0 0' });
    svg.show(steel, !!d);
    arrows.forEach((a, i) => { const s = i ? 1 : -1, y = (i ? BOX[3] : BOX[2]) + s * o; a.to(CX - 78, y - s * 14, CX - 78, y + s * 6, 9); });
    for (const e of [halo, grip]) svg.set(e, { cx: CX, cy: BOX[2] - o - 2 });
  }
  stage.drawn(draw);
  stage.numbers(() => (caught() ? (pull > 7 ? 'Stuck: [c:steel] is caught behind the part' : '[c:Steel] behind the part') : open() >= FAR - 4 ? 'The part is free' : 'Nothing is in the way'));
  stage.handle({ at: () => [CX, BOX[2] - open() - 2], way: 'upright', to: (x, y) => { pull = limit(Math.round(BOX[2] - 2 - y), 0, FAR); }, axes: [{ label: 'Open the mold', min: 0, max: FAR, step: 2, get: () => pull, set: (v) => { pull = v; }, say: () => (caught() && pull > 7 ? 'stuck' : `${open()} mm`) }] });
  stage.choice({ label: 'Part', options: ['I-shape', 'C with lips'], get: () => shape, set: (i) => { shape = i; turned = 0; pull = 0; lips.show(i === 1); } });
  stage.slider({ label: 'Turn the part', color: 'b', min: 0, max: 180, step: 2, get: () => turned, set: (v) => { turned = v; pull = 0; }, say: (v) => `${v}°` });
  const lips = stage.slider({ label: 'Length of the lips', color: 'b', min: 0, max: 22, step: 2, get: () => lip, set: (v) => { lip = v; pull = 0; }, say: (v) => (v ? `${v} mm` : 'none') });
  lips.show(false);
  const free = () => !caught() && pull >= FAR - 4;
  return {
    checks: { stuck: () => !stage.held && caught() > 0 && pull > 12, turn: () => !stage.held && shape === 0 && free(), lips: () => !stage.held && shape === 1 && free() },
    solve: {
      stuck: () => { pull = 30; stage.update(); },
      turn: () => { shape = 0; lips.show(false); turned = 90; pull = FAR; stage.update(); },
      lips: () => { shape = 1; lips.show(true); turned = 0; lip = 0; pull = FAR; stage.update(); },
    },
    film: {
      stuck: async (f) => { await f.set(0, 30); await f.wait(0.5); },
      turn: async (f) => { await f.set(2, 90); await f.set(0, FAR); await f.wait(0.5); },
      lips: async (f) => { await f.set(1, 1); await f.set(0, 30); await f.wait(0.3); await f.set(3, 0); await f.set(0, FAR); await f.wait(0.5); },
    },
  };
});
