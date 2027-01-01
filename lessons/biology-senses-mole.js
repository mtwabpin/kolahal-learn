// A mole that looks for a hidden piece of worm with its nose alone. A finger pulls the nose, and two bars show how much scent each nostril gets. An arrow points to the side
// that gets more. Then a nostril is blocked, or two tubes swap the sides, as in the experiment that this is drawn from.
visual('biology-senses-mole', (stage) => {
  const ARC = 8, WELLS = 15, APART = 0.45, CM = 16.5, NEAREST = 2; // in cm; APART is from the middle of the nose to a nostril
  let place = 3, nose = [1.1, 3.1], way = 0, found = false, moved = false; // the nose in cm from the entry, y away from it

  // ---- The scent ----
  const well = (i) => { const a = Math.PI * (1 - i / (WELLS - 1)); return [ARC * Math.cos(a), ARC * Math.sin(a)]; };
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** In still air the scent of a small piece thins out with the distance. */
  const scent = (p) => 1 / Math.max(far(p, well(place)), 0.6);
  const ahead = () => Math.atan2(nose[1], nose[0]); // the nose points away from the entry
  const beside = (side) => [nose[0] + side * APART * Math.sin(ahead()), nose[1] - side * APART * Math.cos(ahead())];
  /** What the left and the right nostril get. */
  const gets = () => { const [l, r] = [scent(beside(-1)), scent(beside(1))]; return way === 2 ? [r, l] : way === 1 ? [0, r] : [l, r]; };
  const more = () => { const [l, r] = gets(); return (r - l) / (r + l); }; // −1 all left, 1 all right
  const off = () => { const w = well(place); return (Math.atan2(w[1], w[0]) - ahead()) * 180 / Math.PI; }; // how far right of the food the nose points, in degrees

  // ---- The picture ----
  const W = 360, H = 306, E = [180, 164], X = (v) => E[0] + v * CM, Y = (v) => E[1] - v * CM;
  const svg = stage.svg(W, H, 'A mole in a chamber with a half circle of small wells, and how much scent each nostril gets');
  svg.add('path', { d: `M${X(-9.6)} ${Y(-0.5)}V${Y(9.4)}H${X(9.6)}V${Y(-0.5)}`, class: 'f', style: 'fill:color-mix(in srgb, var(--warn) 8%, var(--card))' });
  const cloud = [6, 4.5, 3, 1.5].map((r) => svg.add('circle', { r: r * CM * 0.55, class: 'd solid plain', style: 'fill-opacity:.1' }));
  const wells = Array.from({ length: WELLS }, (_, i) => { const [x, y] = well(i); return svg.add('circle', { cx: X(x), cy: Y(y), r: 7.5, class: 'f', style: 'fill:color-mix(in srgb, var(--text) 14%, var(--card))' }); });
  void wells;
  const worm = svg.add('path', { class: 'c heavy', style: 'stroke-linecap:round' });
  const mole = svg.group();
  mole.add('path', { d: 'M-4 -11C-20 -12 -32 -22 -52 -21C-76 -20 -84 -9 -84 0C-84 9 -76 20 -52 21C-32 22 -20 12 -4 11Z', style: 'fill:color-mix(in srgb, var(--text) 55%, var(--card));stroke:var(--text);stroke-width:1.2' });
  mole.add('path', { d: 'M-30 -18l10 -10l2 5l6 -1l-7 9zM-30 18l10 10l2 -5l6 1l-7 -9z', style: 'fill:color-mix(in srgb, var(--accent) 60%, var(--card));stroke:var(--text);stroke-width:1' });
  mole.add('path', { d: 'M-6 -11C4 -10 9 -5 9 0C9 5 4 10 -6 11Z', style: 'fill:color-mix(in srgb, var(--accent) 70%, var(--card));stroke:var(--text);stroke-width:1' });
  const holes = [mole.add('circle', { cx: 2, cy: -6, r: 2.6, class: 'a solid plain' }), mole.add('circle', { cx: 2, cy: 6, r: 2.6, class: 'b solid plain' })];
  void holes;
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), arrow = svg.arrow('e heavy');
  const BASE = 272, BAR = 56, at = [110, 250];
  const bars = ['a', 'b'].map((c) => svg.add('rect', { width: 46, rx: 4, class: `${c} solid plain` }));
  svg.add('path', { d: `M60 ${BASE}H300`, class: 'axis' });
  const names = ['a', 'b'].map((c, i) => svg.add('text', { x: at[i], y: BASE + 17, class: `${c} strong middle` }, i ? 'right nostril' : 'left nostril'));
  void names;
  const from = at.map((x) => svg.add('text', { x, y: BASE + 32, class: 'middle' }));

  const spot = () => [X(nose[0]), Y(nose[1])];
  function draw() {
    if (far(nose, well(place)) < 1) found = true;
    const [nx, ny] = spot(), [fx, fy] = well(place), a = ahead(), got = gets();
    svg.set(mole.root, { transform: `translate(${round(nx, 1)} ${round(ny, 1)}) rotate(${round(-a * 180 / Math.PI, 1)})` });
    svg.set(halo, { cx: nx, cy: ny });
    svg.show(worm, found);
    svg.set(worm, { d: `M${X(fx) - 6} ${Y(fy) + 2}q3 -7 6 -2t6 -2` });
    for (const c of cloud) { svg.show(c, found); svg.set(c, { cx: X(fx), cy: Y(fy) }); }
    const m = more(), size = Math.abs(m) < 0.004 ? 0 : Math.sign(m) * (8 + 26 * Math.min(1, Math.abs(m) * 4)), [sx, sy] = [Math.sin(a), Math.cos(a)], s = Math.sign(size);
    if (size) arrow.to(nx + s * 19 * sx, ny + s * 19 * sy, nx + (s * 19 + size) * sx, ny + (s * 19 + size) * sy, 10);
    else arrow.show(false);
    bars.forEach((b, i) => { const h = BAR * Math.min(1, got[i] / 1.1) ** 0.55; svg.set(b, { x: at[i] - 23, y: BASE - h, height: h }); });
    svg.set(from[0], {}, ['air from the left', 'blocked', 'air from the right'][way]);
    svg.set(from[1], {}, ['air from the right', 'air from the right', 'air from the left'][way]);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [l, r] = gets(), ratio = Math.round((Math.max(l, r) / Math.min(l, r) - 1) * 100);
    return `${found ? `To the food **${say(far(nose, well(place)), 1)} cm**` : 'The food is hidden'} | ${way === 1 ? 'scent on the right only' : ratio < 1 ? 'the same on both sides' : `the ${r > l ? 'right' : 'left'} gets **${ratio}%** more`}`;
  });
  const put = (x, y) => {
    let r = Math.hypot(x, y), a = Math.atan2(Math.max(y, 0), x);
    r = limit(r, NEAREST, ARC);
    a = limit(a, 0, Math.PI);
    nose = [round(r * Math.cos(a), 2), round(r * Math.sin(a), 2)];
    moved = true;
  };
  stage.handle({ at: spot, to: (x, y) => put((x - E[0]) / CM, (E[1] - y) / CM), axes: [
    { label: 'The nose, left and right', min: -ARC, max: ARC, step: 0.1, get: () => nose[0], set: (v) => put(v, nose[1]), say: (v) => `${say(v, 1)} cm` },
    { label: 'The nose, away from the entry', min: 0, max: ARC, step: 0.1, get: () => nose[1], set: (v) => put(nose[0], v), say: (v) => `${say(v, 1)} cm` }] });
  stage.choice({ label: 'The nostrils', options: ['Both open', 'Left blocked', 'Crossed'], get: () => way, set: (i) => { way = i; moved = false; if (i) found = true; } });
  stage.buttons([['Hide the food elsewhere', () => { place = [3, 9, 5, 2, 8, 6][([3, 9, 5, 2, 8, 6].indexOf(place) + 1) % 6]; nose = [0.2, 3]; way = 0; found = false; moved = false; }]]);
  const to = (w, i, r, turned = 0) => () => { way = w; const a = Math.PI * (1 - i / (WELLS - 1)) - turned * Math.PI / 180; if (w) found = true; nose = [round(r * Math.cos(a), 2), round(r * Math.sin(a), 2)]; moved = true; stage.update(); };
  return {
    checks: {
      found: () => !stage.held && way === 0 && found && far(nose, well(place)) < 1,
      crossed: () => !stage.held && way === 2 && moved && far(nose, well(place)) <= 4 && Math.abs(off()) >= 6,
      blocked: () => !stage.held && way === 1 && moved && Math.hypot(...nose) >= 6.5 && off() >= 8 && off() <= 40,
    },
    solve: { found: () => to(0, place, 7.6)(), crossed: () => to(2, place, 6, 15)(), blocked: () => to(1, place, 7.8, 20)() },
  };
});
