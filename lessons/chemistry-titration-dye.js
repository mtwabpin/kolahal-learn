// Which indicator? A finger moves the band in which a dye changes its color along the pH. Under the curve is the color of the flask at every volume.
visual('chemistry-titration-dye', (stage) => {
  const VOL = 25, C = 0.1, KW = 1e-14, KA = 1.8e-5, KN = KW / 1.8e-5;
  // Where each dye begins and ends to change, and its two colors. The clear one is the gray of water.
  const RED = 'var(--bad)', YELLOW = 'var(--warn)', BLUE = 'var(--info)', CLEAR = 'color-mix(in srgb, var(--muted) 22%, var(--card))', PINK = 'color-mix(in srgb, var(--bad) 62%, var(--info))';
  const DYES = [
    { name: 'methyl orange', from: 3.1, to: 4.4, low: RED, high: YELLOW }, { name: 'methyl red', from: 4.4, to: 6.2, low: RED, high: YELLOW },
    { name: 'bromothymol blue', from: 6, to: 7.6, low: YELLOW, high: BLUE }, { name: 'phenolphthalein', from: 8.3, to: 10, low: CLEAR, high: PINK },
    { name: 'alizarin yellow R', from: 10.2, to: 12, low: YELLOW, high: RED },
  ];
  const middle = (d) => (d.from + d.to) / 2;
  let kind = 0, dye = 4;
  /** The volume run in (mL) at a pH, from the balance of the charges: two acids with sodium hydroxide, and ammonia with hydrochloric acid. */
  const volume = (p, k = kind) => {
    const h = 10 ** -p, d = h - KW / h;
    return k === 2 ? VOL * (C * h / (h + KN) + d) / (C - d) : VOL * (C * (k ? KA / (KA + h) : 1) - d) / (C + d);
  };
  function pH(v) {
    let low = 1, high = 13; // beyond them no volume gives the pH
   
    for (let i = 0; i < 40; i++) { const m = (low + high) / 2; if ((volume(m) < v) !== (kind === 2)) low = m; else high = m; }
    return (low + high) / 2;
  }
  /** From where to where the color changes, in mL, in the order in which it comes. */
  const turns = () => { const d = DYES[dye], t = [volume(d.from), volume(d.to)].map((v) => limit(v, 0, 50)); return kind === 2 ? t.reverse() : t; };
  const near = () => turns().every((v) => Math.abs(v - VOL) <= 0.1);
  const W = 360, H = 322, svg = stage.svg(W, H, 'The curve of a titration, the band of a dye, and the color of the flask at each volume');
  const plot = stage.plot({ svg, x: [0, 50], y: [0, 14], box: [34, 14, 286, 232], xStep: 25, yStep: 7, numbers: false });
  svg.add('text', { x: 28, y: 18, class: 'end' }, '14');
  svg.add('text', { x: 28, y: plot.Y(7) + 4, class: 'end' }, '7');
  svg.add('text', { x: 28, y: plot.Y(0) + 2, class: 'end' }, '0');
  svg.add('text', { x: 40, y: 24, class: 'strong' }, 'pH');
  const id = `dye${Stage.count = (Stage.count ?? 0) + 1}`, up = svg.add('linearGradient', { id, x1: 0, x2: 0, y1: 1, y2: 0 }), ends = [up, up].map((g, i) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); s.setAttribute('offset', i); g.append(s); return s; });
  const band = plot.inside.add('rect', { x: 34, width: 252, class: 'plain', style: `fill:url(#${id});fill-opacity:.55` });
  const curve = plot.points([[0, 0]], 'e bold');
  const drops = [0, 1].map(() => svg.add('line', { y2: 250, class: 'f dashed' }));
  // The strip: the color of what is in the flask, for each half milliliter.
  const STRIP = 250, parts = Array.from({ length: 126 }, (_, i) => svg.add('rect', { x: 34 + i * 2, y: STRIP, width: 2.4, height: 26, class: 'plain' }));
  svg.add('rect', { x: 34, y: STRIP, width: 252, height: 26, rx: 2, class: 'f' });
  svg.add('path', { d: `M${plot.X(25)} ${STRIP + 29}l-6 10h12Z`, class: 'd solid' });
  svg.add('text', { x: plot.X(25), y: STRIP + 56, class: 'd middle' }, '25 mL: as much base as acid');
  svg.add('text', { x: 34, y: STRIP + 42, class: '' }, '0');
  svg.add('text', { x: 286, y: STRIP + 42, class: 'end' }, '50 mL');
  const X = 322, rail = svg.add('line', { x1: X, x2: X, y1: 30, y2: 214, class: 'grid' }), box = svg.add('rect', { x: X - 12, width: 24, rx: 6, style: `fill:url(#${id})`, class: 'f' });
  for (const d of DYES) svg.add('circle', { cx: X, cy: plot.Y(middle(d)), r: 3, class: 'f solid plain' });
  const halo = svg.add('circle', { cx: X, r: 16, class: 'e halo' }), grip = svg.add('circle', { cx: X, r: 9, class: 'e grip' });
  const label = svg.add('text', { style: 'fill:var(--text)' });
  const list = () => { const a = pH(0), b = pH(50); return Array.from({ length: 150 }, (_, i) => a + (b - a) * i / 149).map((p) => [volume(p), p]); };
  function draw() {
    const d = DYES[dye];
    svg.set(ends[0], { style: `stop-color:${d.low}` });
    svg.set(ends[1], { style: `stop-color:${d.high}` });
    svg.set(band, { y: plot.Y(d.to), height: plot.Y(d.from) - plot.Y(d.to) });
    svg.set(box, { y: plot.Y(d.to), height: plot.Y(d.from) - plot.Y(d.to) });
    curve.redo(list());
    // At the ends of its range a tenth of the dye is still in the one color, or already in the other.
    parts.forEach((r, i) => { const p = pH((i + 0.5) * 50 / 126), part = 1 / (1 + 10 ** (-(p - middle(d)) / (d.to - d.from) * 1.91)); svg.set(r, { style: `fill:color-mix(in srgb, ${d.high} ${Math.round(part * 100)}%, ${d.low})` }); });
    turns().forEach((v, i) => svg.set(drops[i], { x1: plot.X(v), x2: plot.X(v), y1: plot.Y(kind === 2 ? [d.to, d.from][i] : [d.from, d.to][i]) }));
    for (const e of [halo, grip]) svg.set(e, { cy: plot.Y(middle(d)) });
    svg.set(label, { y: plot.Y(middle(d)) + 5, x: !kind || (kind === 1) === (middle(d) > 7) ? 40 : 172 }, d.name);
  }
  stage.drawn(draw);
  stage.numbers(() => { const [a, b] = turns(); return `**${DYES[dye].name}** | changes ${b - a < 0.06 && near() ? 'within a drop of 25 mL' : `from ${say(a, 1)} to ${say(b, 1)} mL`}`; });
  const set = (i) => { dye = limit(Math.round(i), 0, 4); };
  stage.handle({
    at: () => [X, plot.Y(middle(DYES[dye]))], way: 'upright',
    to: (x, y) => { const p = plot.yAt(y); set(DYES.reduce((best, d, i) => (Math.abs(middle(d) - p) < Math.abs(middle(DYES[best]) - p) ? i : best), 0)); },
    axes: [{ label: 'The dye', min: 0, max: 4, step: 1, get: () => dye, set, say: (i) => DYES[i].name }],
  });
  stage.choice({ label: 'What is titrated', options: ['HCl', 'Acetic acid', 'Ammonia'], get: () => kind, set: (i) => { kind = i; } });
  const put = (k, d) => () => { kind = k; dye = d; stage.update(); }, good = (k) => () => !stage.held && kind === k && near();
  return { checks: { strong: good(0), weak: good(1), base: good(2) }, solve: { strong: put(0, 2), weak: put(1, 3), base: put(2, 1) } };
});
