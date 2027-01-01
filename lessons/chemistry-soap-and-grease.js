// Why soap takes grease away: a drop of grease on a cloth in water. Soap puts its tails into it and its heads out into the
// water. A finger pulls at the drop: without soap it goes back, with enough of it the drop comes off.
visual('chemistry-soap-and-grease', (stage) => {
  const X = 180, CLOTH = 262, MOST = 10, ENOUGH = 8, BALL = 35, HOLD = 34;
  // soft: the number of soap molecules that the shape shows, which follows soap. pull: how far the finger has pulled the top.
  let soap = 0, soft = 0, pull = [0, 0], loose = null, back = false, down = false, pulled = false;
  /** The half width at the cloth, the height, and how far the sides bulge, for this much soap: flat without it, round with it. */
  function shape() {
    const k = Math.min(1, soft / ENOUGH), mix = (a, b) => a + (b - a) * k;
    return { a: mix(74, 20), h: mix(30, 70), out: mix(-14, 34), top: mix(48, 38) };
  }
  const tip = () => (loose ?? [X + pull[0], CLOTH - shape().h - pull[1]]);
  /** A place on the edge of the drop, for u from 0 (left at the cloth) over 0.5 (the top) to 1, and the way out from it. */
  function edge(u) {
    if (loose) { const w = (u + 0.25) * TAU; return [loose[0] + Math.cos(w) * BALL, loose[1] + Math.sin(w) * BALL, Math.cos(w), Math.sin(w)]; }
    const { a, out, top } = shape(), [x, y] = tip(), left = u < 0.5, s = left ? -1 : 1, t = left ? u * 2 : (1 - u) * 2;
    const p = [[X + s * a, CLOTH], [X + s * (a + out), CLOTH - shape().h * 0.7], [x + s * top * (1 - Math.min(0.6, pull[1] / 120)), y], [x, y]];
    const at = [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
    const along = [0, 1].map((k) => (1 - t) ** 2 * (p[1][k] - p[0][k]) + 2 * (1 - t) * t * (p[2][k] - p[1][k]) + t * t * (p[3][k] - p[2][k])), l = Math.hypot(...along) || 1;
    return [...at, s * -along[1] / l, s * along[0] / l];
  }
  function settle() {
    if (stage.held || !pulled) return;
    pulled = false;
    if (loose) { if (loose[1] > CLOTH - BALL - 34) { loose[1] = CLOTH - BALL - 12; down = true; } } else { if (pull[1] > 24 && soap < ENOUGH) back = true; pull = [0, 0]; }
  }
  const svg = stage.svg(360, 296, 'A drop of grease on a cloth, under water');
  svg.add('rect', { x: 0, y: 8, width: 360, height: CLOTH - 6, rx: 12, class: 'a plain', style: 'fill:var(--info);fill-opacity:.12' });
  svg.add('text', { x: 14, y: 30, class: 'a' }, 'water');
  const grease = svg.add('path', { class: 'b area bold', style: 'fill-opacity:.5' });
  svg.add('path', { d: `M4 ${CLOTH + 8}${Array.from({ length: 22 }, (_, i) => `q8 ${i % 2 ? 9 : -9} 16 0`).join('')}`, class: 'heavy', style: 'stroke:var(--muted);stroke-width:8' });
  svg.add('text', { x: 346, y: CLOTH + 32, class: 'end' }, 'cloth');
  const label = svg.add('text', { class: 'b end' }, 'grease'), dirt = svg.group();
  const bits = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // One molecule on its own, with its two parts named, as the key to the drawing.
  svg.add('path', { d: 'M282 34q5 -6 10 0t10 0t10 0', class: 'c bold' });
  svg.add('circle', { cx: 275, cy: 34, r: 7, class: 'd dot' });
  svg.add('text', { x: 274, y: 58, class: 'd middle' }, 'head');
  svg.add('text', { x: 308, y: 58, class: 'c middle' }, 'tail');
  function draw() {
    settle();
    if (stage.calm) soft = soap;
    const line = Array.from({ length: 41 }, (_, i) => edge(i / 40));
    svg.set(grease, { d: `M${line.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L')}Z` });
    svg.set(label, { x: X - shape().a - Math.max(0, shape().out) - 24, y: CLOTH - 12 });
    svg.show(label, !loose);
    bits.clear();
    for (let i = 0; i < soap; i++) {
      const [px, py, nx, ny] = edge(loose ? i / soap : (i + 0.5) / soap), q = (d, side) => `${round(px + nx * d - ny * side, 1)} ${round(py + ny * d + nx * side, 1)}`;
      // The tail goes into the grease, the head stays in the water.
      bits.add('path', { d: `M${q(2, 0)}Q${q(-3, 5)} ${q(-8, 0)}T${q(-18, 0)}`, class: 'c bold' });
      bits.add('circle', { cx: px + nx * 6, cy: py + ny * 6, r: 7, class: 'd dot' });
    }
    const at = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: at[0], cy: at[1] });
  }
  /** Where the finger takes hold: in the grease, under its top, also when the drop is loose, so that nothing jumps when it comes off. */
  const hold = () => { const [x, y] = tip(); return [x, loose ? y - BALL + 12 : y + 12]; };
  function take(x, y) {
    pulled = true;
    if (loose) { loose = [limit(x, 60, 300), limit(y + BALL - 12, 60, CLOTH - BALL - 12)]; return; }
    pull = [limit(x - X, -90, 90), limit(CLOTH - shape().h - (y - 12), 0, 130)];
    if (soap >= ENOUGH && pull[1] > HOLD) { loose = [X + pull[0], CLOTH - shape().h - pull[1] + BALL]; [pull, down] = [[0, 0], false]; }
  }
  stage.drawn(draw);
  const move = stage.motion((s) => { soft += (soap - soft) * Math.min(1, s * 5); if (Math.abs(soap - soft) < 0.02) { soft = soap; move.rest(); } stage.update(); }, { go: false, held: false });
  stage.handle({
    at: hold, to: take,
    axes: [
      { label: 'Pull the grease sideways', min: 60, max: 300, step: 10, get: () => hold()[0], set: (x) => take(x, hold()[1]) },
      // From the keyboard one press pulls as far as a finger does.
      { label: 'Pull the grease up', min: 0, max: 1, step: 1, get: () => (loose && loose[1] < 180 ? 1 : 0), set: (v) => take(hold()[0], v ? 110 : CLOTH), say: (v) => (v ? 'pulled up' : 'at the cloth') },
    ],
  });
  stage.numbers(() => (loose ? 'Only [d:heads] touch water and cloth' : soap >= ENOUGH ? 'The drop is round and hardly holds on' : soap ? '[c:Tails] in the [b:grease], [d:heads] in the water' : 'No soap: water and [b:grease] keep apart'));
  stage.stepper({ label: 'Soap', min: 0, max: MOST, get: () => soap, set: (v) => { soap = v; if (loose && soap < ENOUGH) loose = null; [back, down] = [false, false]; if (!stage.calm) move.go(); } });
  return {
    checks: { back: () => back && soap === 0, off: () => Boolean(loose) && !stage.held && loose[1] < 190, again: () => Boolean(loose) && down && !stage.held },
    solve: {
      back: () => { [soap, soft, loose] = [0, 0, null]; take(X, 120); stage.update(); },
      off: () => { [soap, soft] = [9, 9]; take(X, 110); if (loose) loose[1] = 120; stage.update(); },
      again: () => { if (!loose) { [soap, soft] = [9, 9]; take(X, 110); } take(loose[0] + 50, CLOTH); stage.update(); },
    },
    film: {
      back: async (film) => { await film.move(hold(), [195, 150], 0.9); await film.wait(1); },
      off: async (film) => { await film.set(1, 9); await film.wait(0.6); await film.move(hold(), [190, 110], 1); await film.wait(0.6); },
      again: async (film) => { await film.move(hold(), [230, 230], 1); await film.wait(0.8); },
    },
  };
});
