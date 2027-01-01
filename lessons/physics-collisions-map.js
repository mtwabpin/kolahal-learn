// A hits B. Every pair of speeds after it is a place in the picture: the momentum allows only a line of them, and the energy only a part of this line.
visual('physics-collisions-map', (stage) => {
  const COME = 6, MASSES = [[1, 2], [1, 1], [2, 1]]; // m/s of A before, B rests; kg
  let kind = 0, va = 1, clock = null;
  const ma = () => MASSES[kind][0], mb = () => MASSES[kind][1];
  /** B's speed follows from A's, since the momentum stays. */
  const other = (v) => ma() * (COME - v) / mb(), vb = () => other(va);
  const energy = (v = va) => ma() * v * v / 2 + mb() * other(v) ** 2 / 2, E0 = () => energy(COME);
  const stick = () => ma() * COME / (ma() + mb()), bounce = () => 2 * stick() - COME;
  const through = () => va > stick() + 1e-9, more = () => va < bounce() - 1e-9;
  const least = () => Math.max(-3.5, COME - 9 * mb() / ma());

  const W = 360, H = 326, TRACK = 66, HIT = 164, R = 15, U = 20;
  const svg = stage.svg(W, H, 'Two pucks after a crash, and below them a picture with the speed of A to the right and the speed of B upward');
  svg.add('path', { d: `M4 ${TRACK}H${W - 4}`, class: 'axis' });
  const cut = `map${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: cut }).append(svg.add('rect', { x: 2, y: 0, width: W - 4, height: TRACK + 2 }));
  const inside = svg.group({ 'clip-path': `url(#${cut})` });
  const pucks = ['a', 'b'].map((c, i) => ({ body: inside.add('rect', { width: R * 2, rx: 4, class: `${c} solid` }), name: inside.add('text', { class: 'middle on' }, i ? 'B' : 'A'), arrow: svg.arrow(`${c} bold`), words: svg.add('text', { x: i ? W - 6 : 6, y: 16, class: `${c} strong${i ? ' end' : ''}` }) }));

  const plot = stage.plot({ svg, x: [-4, 8], y: [-1, 9], box: [26, 90, 26 + 12 * U, 90 + 10 * U], xStep: 2, yStep: 2, numbers: false });
  const { X, Y } = plot;
  // At the edges, where the point never is.
  for (const v of [-2, 0, 2, 4, 6]) svg.add('text', { x: X(v), y: plot.bottom + 15, class: 'middle' }, say(v));
  for (const v of [0, 2, 4, 6, 8]) svg.add('text', { x: plot.left - 6, y: Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 26 + 12 * U, y: H - 2, class: 'a end' }, 'speed of A after, in m/s');
  svg.add('text', { x: X(8), y: 84, class: 'b end' }, 'speed of B after');
  plot.inside.add('path', { d: `M${X(-1)} ${Y(-1)}L${X(8)} ${Y(8)}V${Y(-1)}Z`, class: 'f area plain', style: 'fill-opacity:.16' });
  plot.inside.add('path', { d: `M${X(-1)} ${Y(-1)}L${X(8)} ${Y(8)}`, class: 'f dashed bold' });
  const egg = plot.inside.add('ellipse', { cx: X(0), cy: Y(0), class: 'd area' });
  const line = plot.inside.add('path', { class: 'f bold' }), part = plot.inside.add('path', { class: 'd', style: 'stroke-width:6;stroke-linecap:round' });
  const ends = [0, 1].map(() => plot.inside.add('circle', { r: 5, class: 'd dot' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const BX = 316, FOOT = 290, TALL = 118; // the column of the energy
  svg.add('path', { d: `M${BX - 6} ${FOOT}H${BX + 42}`, class: 'axis' });
  svg.add('text', { x: BX + 18, y: FOOT + 16, class: 'middle' }, 'energy');
  const moving = svg.add('rect', { x: BX, width: 36, class: 'd area' }), heat = svg.add('rect', { x: BX, width: 36, class: 'c area' });
  svg.add('path', { d: `M${BX - 6} ${FOOT - TALL}H${BX + 42}`, class: 'f dashed bold' });
  svg.add('text', { x: BX - 8, y: FOOT - TALL + 4, class: 'end' }, 'before');

  function draw() {
    const v = [va, vb()], t = clock ?? 0.5, far = clock === null ? 7 : 26;
    const pos = v.map((u, i) => HIT + (i ? R : -R) + (t < 0 ? (i ? 0 : COME * t * far) : u * t * far * (clock === null ? 1.6 : 1)));
    pucks.forEach((p, i) => {
      const high = 16 + 8 * (i ? mb() : ma()), x = pos[i], now = t < 0 ? (i ? 0 : COME) : v[i];
      svg.set(p.body, { x: round(x - R), y: TRACK - high, height: high });
      svg.set(p.name, { x: round(x), y: TRACK - high / 2 + 5 });
      const from = limit(x, 8, W - 8), y = TRACK - 40;
      p.arrow.to(from, y, limit(from + now * 11, 3, W - 3), y);
      svg.set(p.words, {}, `${i ? 'B' : 'A'} ${say(now, 1)} m/s`);
    });
    svg.set(egg, { rx: round(Math.sqrt(2 * E0() / ma()) * U, 1), ry: round(Math.sqrt(2 * E0() / mb()) * U, 1) });
    const at = (w) => `${round(X(w), 1)} ${round(Y(other(w)), 1)}`;
    svg.set(line, { d: `M${at(-4)}L${at(8)}` });
    svg.show(pucks[0].name, !(clock === null && through()));
    svg.set(part, { d: `M${at(bounce())}L${at(stick())}` });
    [bounce(), stick()].forEach((w, i) => svg.set(ends[i], { cx: X(w), cy: Y(other(w)) }));
    for (const e of [halo, grip]) svg.set(e, { cx: X(va), cy: Y(vb()) });
    const h = energy() / E0() * TALL, lost = Math.max(0, TALL - h);
    svg.set(moving, { y: FOOT - h, height: h });
    svg.show(heat, lost > 0.5 && !through());
    svg.set(heat, { y: FOOT - TALL, height: lost });
  }
  const run = stage.motion((s) => { clock += s; if (clock > 1.1) { clock = null; run.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => (through() ? 'This can\'t happen: A would have to go through B.'
    : `Energy of motion before **${say(E0(), 0)} J**, after [d:${say(energy(), 1)} J] | ${more() ? `[e:${say(energy() - E0(), 1)} J] more: something has to give them` : energy() < E0() - 0.05 ? `[c:${say(E0() - energy(), 1)} J] are gone from it` : 'nothing is lost'}`));
  const set = (v) => { va = limit(snap(v, 0.1), least(), COME); clock = null; run.rest(); };
  stage.handle({
    at: () => [X(va), Y(vb())],
    // The finger's place, brought to the nearest one on the line.
    to: (x, y) => { const a = plot.xAt(x), b = plot.yAt(y), k = ma() / mb(); set((a + k * (k * COME - b)) / (1 + k * k)); },
    axes: [{ label: 'Speed of A after the crash', min: -3.5, max: COME, step: 0.1, get: () => va, set, say: (v) => `A ${say(v, 1)}, B ${say(other(v), 1)} m/s` }],
  });
  stage.choice({ label: 'The masses of A and B', options: ['1 and 2 kg', '1 and 1 kg', '2 and 1 kg'], get: () => kind, set: (i) => { kind = i; set(va); } });
  stage.buttons([['Let A hit B', () => { if (through()) return; if (stage.calm) return; clock = -1; run.go(); }]]);
  const near = (a, b) => Math.abs(a - b) < 0.051, put = (k, v) => () => { kind = k; set(v); stage.update(); };
  return {
    checks: {
      stick: () => !stage.held && near(va, stick()),
      bounce: () => !stage.held && near(va, bounce()),
      still: () => !stage.held && kind === 1 && near(va, 0),
      more: () => !stage.held && more() && energy() > E0() * 1.05,
    },
    solve: { stick: put(0, 2), bounce: put(0, -2), still: put(1, 0), more: put(1, -1.5) },
  };
});
