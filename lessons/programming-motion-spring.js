// A card pulled to its goal by a spring. A finger pulls one point over a map of all springs: stiffness to the right, damping up. The line on it is where swinging ends.
visual('programming-motion-spring', (stage) => {
  const W = 360, H = 326, L = 30, R = 346, TOP = 12, LOW = 128, MT = 164, MB = 300, K = [25, 400], C = [2, 40], LONG = 1.5;
  let k = 100, c = 34, t = LONG, before = '';

  /** Where the card is at the time s, from 0 to its goal 1, for a mass of 1: x'' = k (1 - x) - c x'. */
  function at(s, k_ = k, c_ = c) {
    const w = Math.sqrt(k_), z = c_ / 2 / w;
    if (Math.abs(z - 1) < 1e-6) return 1 - (1 + w * s) * Math.exp(-w * s);
    if (z < 1) { const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + z * w / d * Math.sin(d * s)); }
    const q = w * Math.sqrt(z * z - 1), a = -z * w + q, b = -z * w - q;
    return 1 - (b * Math.exp(a * s) - a * Math.exp(b * s)) / (b - a);
  }
  const ratio = () => c / 2 / Math.sqrt(k);
  /** How far it shoots past the goal, as a part of its way. */
  const past = () => { const z = ratio(); return z >= 1 ? 0 : Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)); };
  /** When it is within 2% of its way from the goal, for good. */
  const there = () => { for (let n = 1600; n > 0; n--) if (Math.abs(at(n / 200) - 1) > 0.02) return (n + 1) / 200; return 0; };

  const svg = stage.svg(W, H, 'The way of a card over time, and below it a map of springs with their stiffness and damping');
  const X = (s) => L + s / LONG * (R - L - 24), Y = (v) => LOW - v / 1.85 * (LOW - TOP);
  const KX = (v) => L + (v - K[0]) / (K[1] - K[0]) * (R - L), CY = (v) => MB - (v - C[0]) / (C[1] - C[0]) * (MB - MT);
  svg.add('path', { d: `M${L} ${TOP}V${LOW}H${R}`, class: 'axis' });
  svg.add('line', { x1: L, x2: R, y1: Y(1), y2: Y(1), class: 'd dashed' });
  svg.add('text', { x: L + 6, y: Y(1) - 7, class: 'd' }, 'goal');
  for (const s of [0.5, 1, 1.5]) { svg.add('line', { x1: X(s), x2: X(s), y1: LOW, y2: LOW + 5, class: 'axis' }); svg.add('text', { x: X(s), y: LOW + 18, class: 'middle' }, `${s} s`); }
  const curve = svg.add('path', { class: 'e bold', style: 'fill:none' });
  const card = svg.group();
  card.add('rect', { x: -19, y: -13, width: 38, height: 26, rx: 6, class: 'e solid plain' });
  card.add('path', { d: 'M-11 -4H11M-11 4H4', style: 'stroke:var(--card);stroke-width:2.5;fill:none' });
  // The map: above the line it creeps, below it swings.
  const edge = Array.from({ length: 31 }, (_, n) => K[0] + (K[1] - K[0]) * n / 30).map((v) => `${round(KX(v), 1)} ${round(CY(2 * Math.sqrt(v)), 1)}`).join('L');
  svg.add('path', { d: `M${L} ${MT}L${edge}L${R} ${MT}Z`, class: 'b area plain' });
  svg.add('path', { d: `M${L} ${MB}L${edge}L${R} ${MB}Z`, class: 'a area plain' });
  svg.add('path', { d: `M${edge}`, class: 'bold', style: 'fill:none;stroke:var(--text)' });
  svg.add('path', { d: `M${L} ${MT}V${MB}H${R}`, class: 'axis' });
  const words = [[L + 46, MT + 22, 'b', 'creeps'], [R - 60, MB - 14, 'a', 'swings']].map(([x, y, color, text]) => [svg.add('text', { x, y, class: `${color} strong middle` }, text), x, y]);
  svg.add('text', { x: R, y: MB + 23, class: 'end' }, 'stiffer →');
  svg.add('text', { transform: `translate(${L - 16} ${MB}) rotate(-90)` }, 'more damping →');
  const grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:none' }), svg.add('circle', { r: 8, class: 'e grip' })];

  const run = stage.motion((s) => { t = Math.min(LONG, t + s); draw(); if (t >= LONG) run.rest(); }, { go: false });
  const play = () => { t = 0; run.go(); };
  function draw() {
    const now = `${k} ${c}`;
    if (before && before !== now && !stage.calm && !stage.held) play();
    if (!stage.held || !before) before = now;
    const s = stage.held ? LONG : t;
    svg.set(curve, { d: `M${Array.from({ length: 91 }, (_, n) => `${round(X(n / 90 * LONG), 1)} ${round(Y(at(n / 90 * LONG)), 1)}`).join('L')}` });
    svg.set(card.root, { transform: `translate(${round(X(s), 1)} ${round(Y(at(s)), 1)})` });
    for (const e of grip) svg.set(e, { cx: KX(k), cy: CY(c) });
    for (const [e, x, y] of words) svg.show(e, Math.abs(KX(k) - x) > 46 || Math.abs(CY(c) - y + 5) > 26);
  }
  stage.drawn(draw);
  const setK = (v) => { k = limit(snap(v, 5), ...K); }, setC = (v) => { c = limit(snap(v, 0.5), ...C); };
  stage.handle({
    at: () => [KX(k), CY(c)], to: (x, y) => { setK(K[0] + (x - L) / (R - L) * (K[1] - K[0])); setC(C[0] + (MB - y) / (MB - MT) * (C[1] - C[0])); },
    axes: [{ label: 'Stiffness', min: K[0], max: K[1], step: 5, get: () => k, set: setK }, { label: 'Damping', min: C[0], max: C[1], step: 0.5, get: () => c, set: setC }],
  });
  const close = () => { const s = there(); return s > 3 ? 'more than 3 s' : `${say(s, 2)} s`; };
  stage.numbers(() => `stiffness ${k} | damping ${say(c, 1)} | past the goal: ${Math.round(past() * 100)}% | there after ${close()}`);
  stage.buttons([['Play', play]]);
  const go = (a, b) => () => { [k, c] = [a, b]; stage.update(); };
  return {
    checks: { swing: () => !stage.held && past() >= 0.25, edge: () => !stage.held && ratio() >= 0.95 && ratio() <= 1.15, quick: () => !stage.held && past() < 0.015 && there() <= 0.35 },
    solve: { swing: go(100, 5), edge: go(100, 20), quick: go(350, 37.5) },
    test: { at, past, there, ratio, set: (a, b) => { [k, c] = [a, b]; } },
  };
});
