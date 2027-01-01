// A letter as its outline of 20 points, in units of which 1000 make the size of the type. Pulled larger or smaller, and then turned into pixels.
visual('programming-letter-outline', (stage) => {
  const W = 360, S = 8, BASE = 224, LEFT = 48, UNITS = 1000, WIDTH = 530, HIGH = 532, STEM = [[70, 160], [370, 460]];
  const ODD = 16; // here the two stems, equally wide in the font, get a different number of pixels
  let size = 20, shades = 0;
  // An n of our own: M and L go to a point, C has two handles and a point.
  const N = ['M', 70, 0, 'L', 70, 520, 'L', 160, 520, 'L', 160, 450, 'C', 190, 505, 235, 532, 295, 532, 'C', 400, 532, 460, 465, 460, 350, 'L', 460, 0, 'L', 370, 0, 'L', 370, 340, 'C', 370, 415, 335, 450, 275, 450, 'C', 210, 450, 160, 405, 160, 325, 'L', 160, 0];
  const parts = [];
  for (let i = 0; i < N.length;) { const n = N[i] === 'C' ? 6 : 2, v = N.slice(i + 1, i + 1 + n); parts.push({ to: N[i], p: Array.from({ length: n / 2 }, (_, k) => [v[2 * k], v[2 * k + 1]]) }); i += n + 1; }
  /** The outline in short straight lines, in units. */
  const flat = [];
  for (const { to, p } of parts) {
    const a = flat.at(-1);
    if (to !== 'C') { flat.push(p[0]); continue; }
    for (let k = 1; k <= 12; k++) { const t = k / 12, q = 1 - t; flat.push([0, 1].map((i) => q ** 3 * a[i] + 3 * q * q * t * p[0][i] + 3 * q * t * t * p[1][i] + t ** 3 * p[2][i])); }
  }
  /** Where a level line at height y (in pixels) is inside: pairs of from and to. */
  const inside = (y) => {
    const k = size / UNITS, xs = [];
    flat.forEach((a, i) => { const b = flat[(i + 1) % flat.length], [y1, y2] = [a[1] * k, b[1] * k]; if (y1 <= y !== y2 <= y) xs.push((a[0] + (b[0] - a[0]) * (y - y1) / (y2 - y1)) * k); });
    return xs.sort((a, b) => a - b);
  };
  /** How much of each pixel is covered, 0 to 1. Yes or no asks only for its center. */
  const pixels = () => {
    const out = [], wide = Math.ceil(WIDTH * size / UNITS) + 1, LINES = shades ? 8 : 1;
    for (let r = 0; r <= Math.ceil(HIGH * size / UNITS); r++) {
      const row = Array(wide).fill(0);
      for (let l = 0; l < LINES; l++) {
        const xs = inside(r + (l + 0.5) / LINES);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.floor(xs[i]); c <= Math.floor(xs[i + 1]) && c < wide; c++) {
          if (shades) row[c] += Math.max(0, Math.min(c + 1, xs[i + 1]) - Math.max(c, xs[i])) / LINES;
          else if (c + 0.5 >= xs[i] && c + 0.5 < xs[i + 1]) row[c] = 1;
        }
      }
      row.forEach((v, c) => { if (v > 0.01) out.push([c, r, Math.min(v, 1)]); });
    }
    return out;
  };
  /** How many pixels wide each stem is painted, when only centers count. */
  const stems = () => STEM.map(([a, b]) => { let n = 0; for (let c = 0; c < 48; c++) if (c + 0.5 >= a * size / UNITS && c + 0.5 < b * size / UNITS) n++; return n; });

  const svg = stage.svg(W, 246, 'The letter n as an outline with its points, over the pixels that it fills');
  let lines = '';
  for (let x = 0; x <= W; x += S) lines += `M${x} 0V${BASE + 16}`;
  for (let y = 0; y <= BASE + 16; y += S) lines += `M0 ${y}H${W}`;
  svg.add('path', { d: lines, class: 'grid' });
  const STEPS = 10, tones = Array.from({ length: STEPS }, (_, i) => svg.add('path', { class: 'plain', style: `fill:var(--text);fill-opacity:${(i + 1) / STEPS * 0.6}` }));
  svg.add('line', { x1: 0, x2: W, y1: BASE, y2: BASE, class: 'axis' });
  const arms = svg.add('path', { class: 'a' }), outline = svg.add('path', { class: 'c bold' }), offs = svg.add('path', { class: 'a', style: 'stroke-width:5' }), ons = svg.add('path', { class: 'c', style: 'stroke-width:7' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const X = (v) => LEFT + v * size / UNITS * S, Y = (v) => BASE - v * size / UNITS * S, P = ([x, y]) => `${round(X(x), 1)} ${round(Y(y), 1)}`, corner = () => [X(WIDTH) + 14, Y(HIGH) - 14];

  function draw() {
    const d = tones.map(() => '');
    for (const [c, r, v] of pixels()) d[Math.max(0, Math.round(v * STEPS) - 1)] += `M${LEFT + c * S} ${BASE - r * S}h${S}v${-S}h${-S}z`;
    tones.forEach((e, i) => svg.set(e, { d: d[i] || 'M-9 -9' }));
    svg.set(outline, { d: `${parts.map(({ to, p }) => to + p.map(P).join(' ')).join('')}Z` });
    let before = null, a = '', on = '', off = '';
    for (const { to, p } of parts) {
      if (to === 'C') { a += `M${P(before)}L${P(p[0])}M${P(p[2])}L${P(p[1])}`; off += `M${P(p[0])}h.01M${P(p[1])}h.01`; }
      before = p.at(-1);
      on += `M${P(before)}h.01`;
    }
    svg.set(arms, { d: a });
    svg.set(offs, { d: off });
    svg.set(ons, { d: on, style: `stroke-width:${size < 16 ? 5 : 7}` });
    const [x, y] = corner();
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const put = (v) => { size = limit(Math.round(v), 10, 44); };
  stage.handle({ at: corner, to: (x, y) => put(((x - 14 - LEFT) / WIDTH + (BASE - y - 14) / HIGH) / 2 * UNITS / S), axes: [{ label: 'The size of the type', min: 10, max: 44, step: 1, get: () => size, set: put, say: (v) => `${v} pixels` }] });
  stage.choice({ label: 'How pixels are filled', options: ['Yes or no', 'In shades'], get: () => shades, set: (v) => { shades = v; } });
  stage.numbers(() => `Size: ${size} px | A stem: 90 × ${size} ÷ 1000 ${is(90 * size / UNITS, 2)} px`);
  stage.numbers(() => (shades ? 'Each stem has its true weight' : `Stems painted: ${stems().join(' and ')} px wide`));
  return {
    checks: {
      twice: () => !stage.held && size === 40,
      uneven: () => !stage.held && !shades && stems()[0] !== stems()[1],
      shades: () => !stage.held && shades === 1 && stems()[0] !== stems()[1],
    },
    solve: {
      twice: () => { size = 40; stage.update(); },
      uneven: () => { size = ODD; shades = 0; stage.update(); },
      shades: () => { if (stems()[0] === stems()[1]) size = ODD; shades = 1; stage.update(); },
    },
  };
});
