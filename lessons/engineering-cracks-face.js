// The broken face of a steel bar: a crack that grew slowly from the edge, with marks on its way, and the rest that broke at once.
visual('engineering-cracks-face', (stage) => {
  // A strong steel: toughness in MPa√m, and Paris' law da/dN = A·ΔK³ in m for each load, with ΔK in MPa√m.
  const KC = 50, A = 1e-11, SHAPE = 1.12 * 2 / Math.PI, START = 1, FOUND = 400, MARKS = 10;
  let load = 300, a = 1, broken = false;
  const K = (v = a) => SHAPE * load * Math.sqrt(Math.PI * v / 1000);
  const last = (s = load) => (KC / (SHAPE * s)) ** 2 / Math.PI * 1000;
  /** How many loads the crack takes from 1 mm to v, in mm: Paris' law, added up exactly. And how far it is after n. */
  const speed = () => A * (SHAPE * load * Math.sqrt(Math.PI)) ** 3 / 2;
  const loads = (v) => ((START / 1000) ** -0.5 - (v / 1000) ** -0.5) / speed();
  const after = (n) => 1000 / ((START / 1000) ** -0.5 - n * speed()) ** 2;
  const W = 360, MX = 180, TOP = 30, S = 7, H = 196, svg = stage.svg(W, 268, 'The cross section of a bar. A crack grows from the middle of its upper edge as a half circle, with marks');
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const clip = svg.add('clipPath', { id: 'cracks-face-bar' });
  clip.append(svg.add('rect', { x: 20, y: TOP, width: 320, height: H, rx: 3 }));
  const all = svg.group({ 'clip-path': 'url(#cracks-face-bar)' });
  const bar = all.add('rect', { x: 20, y: TOP, width: 320, height: H, class: 'f area' });
  // The rough part: short strokes, as many facets catch the light.
  const rough = all.add('path', { class: 'c', style: 'stroke-opacity:.75', d: Array.from({ length: 520 }, () => { const x = 20 + chance() * 320, y = TOP + chance() * H, t = chance() * 3.1, l = 3 + chance() * 5; return `M${round(x, 1)} ${round(y, 1)}l${round(Math.cos(t) * l, 1)} ${round(Math.sin(t) * l, 1)}`; }).join('') });
  const smooth = all.add('circle', { cx: MX, cy: TOP, style: 'fill:var(--card)', class: 'plain' }), tint = all.add('circle', { cx: MX, cy: TOP, class: 'a area bold' });
  const marks = Array.from({ length: MARKS - 1 }, () => all.add('circle', { cx: MX, cy: TOP, class: 'a' }));
  const limitLine = all.add('circle', { cx: MX, cy: TOP, class: 'c dashed' }), found = all.add('circle', { cx: MX, cy: TOP, r: last(FOUND) * S, class: 'e heavy dashed' });
  all.add('circle', { cx: MX, cy: TOP, r: START * S, class: 'solid plain', style: 'fill:var(--text)' });
  svg.add('rect', { x: 20, y: TOP, width: 320, height: H, rx: 3, class: 'f bold' });
  const halo = svg.add('circle', { cx: MX, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: MX, r: 8, class: 'a grip' });
  const note = svg.add('text', { x: MX, y: 18, class: 'middle' }), inner = svg.add('text', { x: 30, y: TOP + H - 12, class: 'c strong' }, 'broke at once'), piece = svg.add('text', { x: 20, y: 256, class: 'e' }, '');
  svg.add('path', { d: 'M270 248H340M270 244v8M340 244v8', class: 'f' });
  svg.add('text', { x: 262, y: 252, class: 'end' }, '10 mm');
  let task = '';
  function draw() {
    const end = last();
    svg.show(rough, broken);
    svg.show(inner, broken);
    svg.set(bar, { style: `fill-opacity:${broken ? 0.12 : 0.3}` });
    for (const e of [smooth, tint]) svg.set(e, { r: a * S });
    const whole = loads(end);
    marks.forEach((e, i) => { const r = after(whole * (i + 1) / MARKS); svg.show(e, r < a - 0.05); svg.set(e, { r: r * S }); });
    svg.show(limitLine, !broken && a > START + 0.2);
    svg.set(limitLine, { r: end * S });
    for (const e of [halo, grip]) { svg.show(e, !broken); svg.set(e, { cy: TOP + a * S + 14 }); }
    svg.set(note, {}, broken ? `the smooth part is ${say(end, 1)} mm deep` : 'the crack begins here, 1 mm deep');
    svg.set(piece, {}, '- - a face that was found');
  }
  stage.drawn(draw);
  const thousand = (n) => { const v = Math.round(n / 100) * 100; return v >= 1e4 ? `${Math.floor(v / 1000)}\u00a0${String(v % 1000).padStart(3, '0')}` : String(v); };
  stage.numbers(() => (broken ? `[c:Broke] after ${thousand(loads(last()))} loads | of ${load} MPa` : `[a:${say(a, 1)} mm] after ${thousand(loads(a))} loads, ${say(loads(a) / loads(last()) * 100, 0)}% of its life | $K$ ${is(K(), 0)} of 50`));
  const grow = (v) => { if (broken) return; a = limit(snap(v, 0.1), START, last()); if (v >= last() - 0.05) { a = last(); broken = true; } };
  const fresh = () => { broken = false; a = START; };
  const hold = stage.handle({ at: () => [MX, TOP + a * S + 14], way: 'upright', to: (x, y) => grow((y - 14 - TOP) / S), axes: [{ label: 'Depth of the crack', min: 1, max: 24, step: 0.1, get: () => a, set: grow, say: (v) => `${say(v, 1)} mm` }] });
  stage.slider({ label: 'Load, from 0 to', color: 'b', min: 260, max: 600, step: 20, get: () => load, set: (v) => { if (v !== load) { load = v; fresh(); } }, say: (v) => `${v} MPa` });
  stage.buttons([['New bar', fresh]]);
  stage.again.push(() => hold.show(!broken));
  const broke = (s) => () => { load = s; fresh(); grow(40); stage.update(); };
  return {
    checks: { half: () => !stage.held && !broken && Math.abs(loads(a) / loads(last()) - 0.5) < 0.05, breaks: () => broken && !stage.held, found: () => broken && !stage.held && load === FOUND },
    solve: { half: () => { fresh(); a = snap(after(loads(last()) / 2), 0.1); stage.update(); }, breaks: broke(300), found: broke(FOUND) },
    film: { found: async (film) => { await film.set(1, FOUND); await film.set(0, 24); } },
  };
});
