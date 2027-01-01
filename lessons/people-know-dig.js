// A cut through the ground at a dig. A finger brings the trowel to a layer and lets go: the layer comes off if nothing lies on it. So the pit, dug last, is emptied before the floor it cuts through.
visual('people-know-dig', (stage) => {
  const W = 360, H = 322, L = 10, R = 350, P1 = 226, P2 = 290;
  // In the order in which they can be taken off, the youngest first. spot is where the trowel works, find what comes out.
  const LAYERS = [
    { name: 'the topsoil', d: `M${L} 44Q90 38 180 43T${R} 42V74H${L}Z`, spot: [120, 59], c: 'd', o: 0.35 },
    { name: 'the filling of the pit', d: `M${P1} 74H${P2}L${P2 - 7} 222Q258 236 ${P1 + 7} 222Z`, spot: [258, 130], c: 'f', o: 0.55, find: 'bottle', at: [258, 205] },
    { name: 'the rubble', d: null, y: [74, 114], spot: [110, 94], c: 'c', o: 0.3 },
    { name: 'the floor', d: null, y: [114, 134], spot: [70, 124], c: 'b', o: 0.6, find: 'coin', at: [150, 124] },
    { name: 'the river mud', d: null, y: [134, 184], spot: [110, 160], c: 'a', o: 0.3 },
    { name: 'the dark soil', d: null, y: [184, 226], spot: [170, 205], c: 'f', o: 0.85, find: 'blade', at: [96, 205] },
  ];
  // The pit cuts through the lower layers.
  for (const l of LAYERS) if (!l.d) { const [a, b] = l.y, e = (y) => (y - 74) / 148 * 7; l.d = `M${L} ${a}H${P1 + e(a)}L${P1 + e(b)} ${Math.min(b, 222)}${b > 222 ? `V${b}` : ''}H${L}ZM${P2 - e(a)} ${a}H${R}V${b}H${P2 - e(b)}${b > 222 ? 'V222' : ''}Z`; }
  let off = 0, at = [30, 22], words = 'Nothing taken off yet', held = false;
  const SHELF = 276, slot = (i) => 84 + i * 110;
  function layer([x, y]) {
    const e = (y - 74) / 148 * 7;
    if (y >= 74 && y <= 230 && x > P1 + e && x < P2 - e) return 1;
    return y < 34 || y > 226 ? -1 : y < 74 ? 0 : y < 114 ? 2 : y < 134 ? 3 : y < 184 ? 4 : 5;
  }
  function take() {
    const i = layer(at);
    if (i < 0) return;
    if (i < off) words = i === 1 ? 'The pit is empty here' : 'This is taken off already';
    else if (i > off) words = `Not yet: [c:${LAYERS[off].name}] is younger`;
    else { off++; words = `Taken off: [d:${LAYERS[i].name}]`; }
  }

  const svg = stage.svg(W, H, 'A cut through the ground with topsoil, a pit, rubble, a floor, river mud and dark soil, and a trowel');
  svg.add('path', { d: `M${L} 226H${P1 + 7}V222Q258 236 ${P2 - 7} 222V226H${R}V246H${L}Z`, class: 'b area plain', style: 'fill-opacity:.14' });
  svg.add('text', { x: 20, y: 242 }, 'ground that nobody has touched');
  const shapes = LAYERS.map((l) => ({ ghost: svg.add('path', { d: l.d, class: 'f dashed', style: 'stroke-opacity:.45' }), body: svg.add('path', { d: l.d, class: `${l.c} area`, style: `fill-opacity:${l.o};stroke-opacity:.7` }) }));
  const thing = (kind, x, y) => {
    const g = svg.group({ transform: `translate(${x} ${y})` }), ink = 'fill:var(--card);stroke:var(--text);stroke-width:1.8';
    if (kind === 'bottle') g.add('path', { d: 'M-3 -14H3V-7Q7 -4 7 1V13H-7V1Q-7 -4 -3 -7Z', style: ink });
    if (kind === 'coin') { g.add('circle', { r: 7.5, style: ink }); g.add('path', { d: 'M-2 -3.5H1V3.5', style: 'stroke:var(--text);stroke-width:1.6' }); }
    if (kind === 'blade') g.add('path', { d: 'M-11 5L-3 -5L9 -7L12 -2L3 6Z', style: ink });
    return g;
  };
  const finds = LAYERS.filter((l) => l.find), lying = finds.map((l) => thing(l.find, ...l.at));
  svg.add('text', { x: 12, y: SHELF + 5 }, 'Finds');
  finds.forEach((l, i) => svg.add('rect', { x: slot(i) - 20, y: SHELF - 19, width: 40, height: 38, rx: 10, class: 'f dashed', style: 'stroke-opacity:.6' }));
  const kept = finds.map((l, i) => thing(l.find, slot(i), SHELF)), names = ['glass bottle', 'coin', 'stone blade'].map((n, i) => svg.add('text', { x: slot(i), y: SHELF + 36, class: 'middle', style: 'fill:var(--text)' }, n));
  const trowel = svg.group();
  trowel.add('circle', { r: 15, class: 'e halo' });
  trowel.add('path', { d: 'M0 9L-8 -5H8Z', class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
  trowel.add('path', { d: 'M0 -6V-10M0 -11V-20', style: 'stroke:var(--accent);stroke-width:5' });

  function draw() {
    if (held && !stage.held) take();
    held = !!stage.held;
    shapes.forEach(({ body }, i) => svg.show(body, i >= off));
    finds.forEach((l, i) => { const out = LAYERS.indexOf(l) < off; svg.show(lying[i], !out); svg.show(kept[i], out); svg.show(names[i], out); });
    svg.set(trowel.root, { transform: `translate(${round(at[0], 1)} ${round(at[1], 1)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => words);
  const reach = (n) => { n = Math.round(n); if (n === off) return; off = n; at = n ? [...LAYERS[n - 1].spot] : [30, 22]; words = n ? `Taken off: [d:${LAYERS[n - 1].name}]` : 'Nothing taken off yet'; };
  stage.handle({
    at: () => at, to: (x, y) => { at = [limit(x, 16, W - 16), limit(y, 20, 236)]; },
    axes: [{ label: 'How many layers are taken off', min: 0, max: LAYERS.length, step: 1, get: () => off, set: reach, say: (v) => (v ? `${v}, the last was ${LAYERS[v - 1].name}` : '0') }],
  });
  stage.buttons([['Put all back', () => reach(0)]]);
  const go = (n) => () => { reach(n); stage.update(); };
  const show = (a, b) => async (film) => { for (let i = a; i <= b; i++) await film.move(at, LAYERS[i - 1].spot, 0.9); };
  return { checks: { floor: () => off >= 4, blade: () => off >= 6 }, solve: { floor: go(4), blade: go(6) }, film: { floor: show(1, 4), blade: show(5, 6) } };
});
