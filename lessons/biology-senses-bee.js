// A flower under light of one color at a time. A finger pulls along the spectrum, past violet into the ultraviolet, and the picture shows how much of that light
// each part of the flower sends back. Then all of it together, as three kinds of cells in our eye or in a bee's would take it.
visual('biology-senses-bee', (stage) => {
  const LOW = 300, HIGH = 700, VIOLET = 400, RED = 650; // nm: where our eye begins, and where a bee's ends
  let light = 560, eye = 0;

  // ---- How much light of a wavelength each part sends back, 0 to 1. Smooth curves after what was measured on Rudbeckia ----
  const bell = (w, at, wide) => Math.exp(-(((w - at) / wide) ** 2)), rise = (w, at) => 1 / (1 + Math.exp((at - w) / 9));
  const PARTS = {
    leaf: (w) => 0.03 + 0.1 * bell(w, 552, 42) + 0.02 * bell(w, 620, 40),
    tip: (w) => 0.03 + 0.36 * bell(w, 356, 34) + 0.68 * rise(w, 506),
    base: (w) => 0.03 + 0.66 * rise(w, 518),
    disc: (w) => 0.03 + 0.1 * rise(w, 610),
  };
  /** How much of it one kind of cell takes, on average over its range. */
  const taken = (back, at, wide) => { let sum = 0, all = 0; for (let w = LOW; w <= HIGH; w += 5) { const k = bell(w, at, wide); sum += k * back(w); all += k; } return sum / all; };
  /** The color of light as we see it, each part 0 to 1. Ultraviolet has none for us: it is shown in gray. */
  function tint(w) {
    if (w < VIOLET) return [0.8, 0.8, 0.84];
    const stops = [[400, 0.5, 0.25, 0.85], [440, 0.3, 0.3, 1], [480, 0.15, 0.7, 1], [510, 0.15, 0.95, 0.4], [555, 0.65, 1, 0.15], [580, 1, 0.92, 0.1], [610, 1, 0.55, 0.1], [650, 1, 0.2, 0.15], [700, 0.75, 0.08, 0.1]];
    const i = Math.max(1, stops.findIndex((s) => s[0] >= w)), [p, q] = [stops[i - 1], stops[i]], k = (w - p[0]) / (q[0] - p[0]);
    return [1, 2, 3].map((n) => p[n] + (q[n] - p[n]) * k);
  }
  const rgb = (list) => `rgb(${list.map((v) => Math.round(255 * limit(v, 0, 1) ** 0.55)).join(' ')})`;
  function color(back) {
    if (eye === 0) return rgb(tint(light).map((v) => v * back(light) * 1.3));
    if (eye === 1) return rgb([taken(back, 600, 35), taken(back, 540, 30), taken(back, 450, 22)].map((v) => v * 1.2));
    return rgb([taken(back, 544, 40), taken(back, 436, 30), taken(back, 344, 30)].map((v) => v * 1.5)); // green, blue and ultraviolet, shown as red, green and blue
  }

  // ---- The picture ----
  const W = 360, H = 304, L = 24, R = 336, BAND = 250, X = (w) => L + (w - LOW) / (HIGH - LOW) * (R - L), at = [180, 102];
  const svg = stage.svg(W, H, 'A flower in light of one color, and the spectrum from ultraviolet to red below it');
  const card = svg.add('rect', { x: 8, y: 2, width: 344, height: 200, rx: 14, style: 'stroke:none' });
  const PETALS = 13, tips = [], bases = [], veins = [];
  for (let n = 0; n < PETALS; n++) {
    const g = svg.group({ transform: `translate(${at[0]} ${at[1]}) rotate(${n * 360 / PETALS + 6})` });
    tips.push(g.add('path', { d: 'M-9 -18C-19 -46 -18 -78 -8 -91Q-4 -95 0 -91Q4 -95 8 -91C18 -78 19 -46 9 -18Z', style: 'stroke:none' }));
    bases.push(g.add('path', { d: 'M-9 -18C-14 -32 -17 -44 -17 -55L-11 -51L-6 -58L0 -52L6 -58L11 -51L17 -55C17 -44 14 -32 9 -18Z', style: 'stroke:none' }));
    veins.push(g.add('path', { d: 'M-9 -18C-19 -46 -18 -78 -8 -91Q-4 -95 0 -91Q4 -95 8 -91C18 -78 19 -46 9 -18M-5 -28L-5 -86M5 -28L5 -86', style: 'fill:none;stroke:rgb(0 0 0 / .28);stroke-width:1' }));
  }
  const disc = svg.add('circle', { cx: at[0], cy: at[1], r: 25, style: 'stroke:rgb(0 0 0 / .35);stroke-width:1' });
  for (let n = 0; n < 60; n++) { const a = n * 2.39996, r = 2.9 * Math.sqrt(n); svg.add('circle', { cx: at[0] + r * Math.cos(a), cy: at[1] + r * Math.sin(a), r: 1.1, style: 'stroke:none;fill:rgb(255 255 255 / .22)' }); }

  // ---- The spectrum, and who sees what of it ----
  const range = (from, to, y, name, cls) => {
    svg.add('path', { d: `M${X(from)} ${y}H${X(to)}`, class: `${cls} heavy` });
    return svg.add('text', { x: from === LOW ? X(to) + 7 : X(from) - 7, y: y + 4, class: from === LOW ? cls : `${cls} end` }, name);
  };
  range(VIOLET, HIGH, 211, 'we see', 'a');
  range(LOW, RED, 223, 'bee', 'b');
  const STEP = 8;
  for (let w = LOW; w < HIGH; w += STEP) svg.add('rect', { x: X(w), y: BAND - 8, width: X(w + STEP) - X(w) + 0.6, height: 16, style: `stroke:none;fill:${w < VIOLET ? 'color-mix(in srgb, var(--muted) 45%, var(--card))' : rgb(tint(w + STEP / 2).map((v) => v * 0.8))}` });
  for (const w of [300, 400, 500, 600, 700]) svg.add('text', { x: X(w), y: 284, class: 'middle' }, w);
  svg.add('text', { x: X(350), y: 300, class: 'middle' }, 'ultraviolet');
  svg.add('text', { x: X(650), y: 300, class: 'middle' }, 'red');
  const halo = svg.add('circle', { cy: BAND, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BAND, r: 8, class: 'e grip' });

  function draw() {
    svg.set(card, { style: `stroke:none;fill:${color(PARTS.leaf)}` });
    const [t, b] = [color(PARTS.tip), color(PARTS.base)];
    for (const p of tips) svg.set(p, { style: `stroke:none;fill:${t}` });
    for (const p of bases) svg.set(p, { style: `stroke:none;fill:${b}` });
    svg.set(disc, { style: `stroke:rgb(0 0 0 / .35);stroke-width:1;fill:${color(PARTS.disc)}` });
    for (const g of [halo, grip]) { svg.set(g, { cx: X(light) }); svg.show(g, eye === 0); }
  }
  stage.drawn(draw);
  const part = (back) => `${Math.round(back(light) * 100)}%`;
  stage.numbers(() => (eye === 0 ? `Light of **${light} nm** | sent back in this model: tips **${part(PARTS.tip)}**, inner part **${part(PARTS.base)}**`
    : eye === 1 ? 'All light together, in our colors' : 'Shown: ultraviolet as blue, blue as green, green as red'));
  const pull = stage.handle({
    at: () => [X(light), BAND], way: 'sideways', to: (x) => { light = limit(snap(LOW + (x - L) / (R - L) * (HIGH - LOW), 5), LOW, HIGH); },
    axes: [{ label: 'The wavelength of the light', min: LOW, max: HIGH, step: 5, get: () => light, set: (v) => { light = v; }, say: (v) => `${v} nanometers` }],
  });
  stage.choice({ label: 'What the picture shows', options: ['One light', 'Our eye', 'Bee\'s eye'], get: () => eye, set: (i) => { eye = i; pull.show(i === 0); } });
  const go = (w, e) => () => { light = w; eye = e; pull.show(e === 0); stage.update(); };
  return {
    checks: { ring: () => !stage.held && eye === 0 && light >= 330 && light <= 385, red: () => !stage.held && eye === 0 && light >= 660, bee: () => eye === 2 },
    solve: { ring: go(355, 0), red: go(680, 0), bee: go(680, 2) },
  };
});
