// The studies nobody saw: a funnel of 60 invented studies, small ones at the bottom where chance throws them wide. Only 13 are published: the 4 largest, each that is
// clearly above 0, and one in twelve of the rest. The others lie in a drawer that a finger opens. A line leaves out the small ones.
visual('statistics-studies-drawer', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const N = 60, BIG = 4, LOW = 4.3, random = draws(319), bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const luck = Array.from({ length: N }, (_, i) => ({ e: i < BIG ? 1.1 + i * 0.2 : 1.9 + 2.3 * (i - BIG) / (N - BIG - 1), z: bell() })); // e is the standard error
  let truth = 1, open = 0, cut = LOW;
  const studies = () => luck.map(({ e, z }, i) => { const v = truth + z * e; return { v, e, out: v > 1.96 * e || i < BIG || i % 12 === 7 }; });
  /** Those that one sees: published, or taken out of the drawer so far. */
  function seen() {
    const list = studies(), hidden = list.filter((s) => !s.out), free = Math.round(open * hidden.length);
    hidden.forEach((s, k) => { s.place = k; s.free = k < free; });
    return list;
  }
  const counted = () => seen().filter((s) => (s.out || s.free) && s.e <= cut + 1e-9);
  const mean = () => { let w = 0, s = 0; for (const { v, e } of counted()) { w += 1 / e ** 2; s += v / e ** 2; } return s / w; };

  const H = 322, X = (v) => 18 + (v + 9) * 15.5, Y = (e) => 22 + e * 44, BOTTOM = Y(LOW) + 6, KNOB = 342, BOX = 256, PULL = 304, L = 40, R = 320;
  const svg = stage.svg(360, H, 'Studies as dots: sideways their result, large studies at the top. Below it a drawer with the studies that were not published');
  const away = svg.add('rect', { x: 0, width: 360, class: 'f area plain', style: 'fill-opacity:.25' });
  svg.add('path', { d: `M${X(0)} 20V${BOTTOM}`, style: 'stroke:var(--text)' });
  const funnel = svg.add('path', { class: 'd dashed' }), real = svg.add('path', { class: 'd bold' }), line = svg.add('path', { class: 'e heavy' }), head = svg.add('text', { y: 14, class: 'e strong middle' });
  const faint = svg.add('path', { class: 'f', style: 'stroke-width:6;stroke-linecap:round' }), freed = svg.add('path', { class: 'c', style: 'stroke-width:6.5;stroke-linecap:round' }), known = svg.add('path', { class: 'a', style: 'stroke-width:7.5;stroke-linecap:round' });
  svg.add('text', { x: 4, y: 40 }, 'large');
  svg.add('text', { x: 4, y: 56 }, 'studies');
  svg.add('path', { d: `M4 ${BOTTOM}H352`, class: 'axis' });
  for (const v of [-5, 0, 5, 10]) svg.add('text', { x: X(v), y: BOTTOM + 17, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  const level = svg.add('path', { class: 'b bold' }), lh = svg.add('circle', { cx: KNOB, r: 14, class: 'b halo' }), lg = svg.add('circle', { cx: KNOB, r: 8, class: 'b grip' });
  svg.add('rect', { x: 8, y: BOX - 10, width: 344, height: 36, rx: 6, class: 'c' });
  const stored = svg.add('path', { class: 'c', style: 'stroke-width:6.5;stroke-linecap:round' });
  svg.add('path', { d: `M${L} ${PULL}H${R}`, class: 'grid', style: 'stroke-width:4' });
  const way = svg.add('path', { class: 'c heavy' }), dh = svg.add('circle', { cy: PULL, r: 14, class: 'c halo' }), dg = svg.add('circle', { cy: PULL, r: 8, class: 'c grip' });
  const word = svg.add('text', { x: R + 8, y: PULL + 17, class: 'end' }, 'open the drawer');

  function draw() {
    const list = seen(), dot = (s) => `M${round(X(s.v), 1)} ${round(Y(s.e), 1)}h0`, join = (f, g = dot) => list.filter(f).map(g).join(''), inside = (s) => s.e <= cut + 1e-9, m = mean();
    svg.set(known, { d: join((s) => s.out && inside(s)) });
    svg.set(freed, { d: join((s) => s.free && inside(s)) });
    svg.set(faint, { d: join((s) => (s.out || s.free) && !inside(s)) });
    svg.set(stored, { d: join((s) => !s.out && !s.free, (s) => `M${20 + Math.floor(s.place / 2) * 13.6} ${BOX + 1 + (s.place % 2) * 13}h0`) });
    svg.set(away, { y: Y(cut) + 4, height: BOTTOM - Y(cut) - 4 });
    svg.set(level, { d: `M4 ${round(Y(cut) + 4, 1)}H${KNOB}` });
    for (const e of [lh, lg]) svg.set(e, { cy: Y(cut) + 4 });
    svg.set(funnel, { d: `M${round(X(truth - 1.96 * LOW), 1)} ${Y(LOW)}L${round(X(truth), 1)} ${Y(0)}L${round(X(truth + 1.96 * LOW), 1)} ${Y(LOW)}` });
    svg.set(real, { d: `M${X(truth)} ${Y(0)}V${BOTTOM}` });
    svg.set(line, { d: `M${round(X(m), 1)} ${Y(0)}V${Y(cut) + 4}` });
    svg.set(head, { x: X(m) }, `average ${round(m, 1) > 0 ? '+' : ''}${say(m, 1)}`);
    svg.set(way, { d: `M${L} ${PULL}H${round(L + open * (R - L), 1)}` });
    for (const e of [dh, dg]) svg.set(e, { cx: L + open * (R - L) });
    svg.show(word, open < 0.5);
  }
  stage.drawn(draw);
  stage.numbers(() => `Truth: [d:${truth ? '+1' : '0'}] | counted: ${counted().length} of ${N} studies`);
  const pull = (v) => { open = limit(Math.round(v * 20) / 20, 0, 1); }, leave = (v) => { cut = round(limit(Math.round(v * 10) / 10, 1.5, LOW), 1); };
  stage.handle({ at: () => [L + open * (R - L), PULL], way: 'sideways', to: (x) => pull((x - L) / (R - L)), axes: [{ label: 'How far the drawer is open', min: 0, max: 1, step: 0.05, get: () => open, set: pull, say: (v) => `${Math.round(v * 100)}%` }] });
  stage.handle({ at: () => [KNOB, Y(cut) + 4], way: 'upright', to: (_x, y) => leave((y - 26) / 44), axes: [{ label: 'Largest standard error that counts', min: 1.5, max: LOW, step: 0.1, get: () => cut, set: leave, say: (v) => say(v, 1) }] });
  stage.choice({ label: 'What is true', options: ['True: +1', 'True: no difference'], get: () => 1 - truth, set: (i) => { truth = 1 - i; } });
  const go = (o, c, t) => () => { [open, cut, truth] = [o, c, t]; stage.update(); }, still = () => !stage.held;
  return {
    checks: { open: () => still() && open === 1 && cut === LOW && truth === 1, large: () => still() && open === 0 && truth === 1 && Math.abs(mean() - truth) <= 0.3, nothing: () => still() && open === 0 && truth === 0 && cut === LOW },
    solve: { open: go(1, LOW, 1), large: go(0, 1.7, 1), nothing: go(0, LOW, 0) },
  };
});
