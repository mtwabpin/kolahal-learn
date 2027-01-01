// Someone on a sled throws stones back, many at once or one by one. The plot keeps the speed after each throw, for this try and the one before.
visual('physics-collisions-stones', (stage) => {
  const STONE = 5, COUNT = 12, REST = 60, AWAY = 6; // kg, stones, kg of person and sled, m/s between stones and sled after a throw
  let grab = 12, gone = 0, v = 0, road = [[0, 0]], before = null, fly = null, slid = 0;
  const on = () => REST + STONE * (COUNT - gone);
  /** The stones get all their momentum from the sled, so both together keep what they had. */
  const gain = (k = grab) => AWAY * STONE * k / on();
  const throws = () => road.length - 1;
  function toss() {
    if (gone >= COUNT) return;
    const k = Math.min(grab, COUNT - gone);
    v += gain(k);
    gone += k;
    road.push([gone, v]);
    grab = limit(grab, 1, Math.max(1, COUNT - gone));
    if (!stage.calm) fly = { k, t: 0 };
  }
  function again() {
    if (throws()) before = road;
    [gone, v, road, fly, slid] = [0, 0, [[0, 0]], null, slid];
  }

  const W = 360, H = 318, ICE = 92, X0 = 22, SW = 14, KNOB = 30;
  const svg = stage.svg(W, H, 'A sled on ice with a person and twelve stones. Below it a plot of its speed after each throw');
  svg.add('rect', { x: 0, y: ICE, width: W, height: 12, class: 'a area plain', style: 'fill-opacity:.25' });
  const ticks = svg.add('path', { class: 'a bold' });
  svg.add('path', { d: `M12 ${ICE - 16}H238Q252 ${ICE - 16} 252 ${ICE - 28}M26 ${ICE - 1}H232Q248 ${ICE - 1} 254 ${ICE - 12}M44 ${ICE - 16}V${ICE - 2}M206 ${ICE - 16}V${ICE - 2}`, class: 'f heavy' });
  const stones = Array.from({ length: COUNT }, (_, i) => svg.add('rect', { x: X0 + i * SW + 0.5, y: ICE - 34, width: SW - 1.5, height: 15, rx: 5 }));
  const who = svg.group({ transform: `translate(214 ${ICE - 18})` });
  who.add('path', { d: 'M-4 -6L14 -8M14 -8L22 0', class: 'e', style: 'stroke-width:7;stroke-linecap:round' });
  who.add('path', { d: 'M-4 -8L-8 -30', class: 'e', style: 'stroke-width:13;stroke-linecap:round' });
  who.add('path', { d: 'M-8 -30L-24 -18', class: 'e', style: 'stroke-width:5;stroke-linecap:round' });
  who.add('circle', { cx: -7, cy: -48, r: 9, class: 'e solid' });
  const arrow = svg.arrow('d heavy'), speed = svg.add('text', { x: W - 8, y: ICE - 52, class: 'd strong end' });
  const reach = svg.add('path', { class: 'c bold' }), halo = svg.add('circle', { cy: KNOB, r: 14, class: 'c halo' }), grip = svg.add('circle', { cy: KNOB, r: 8, class: 'c grip' });
  const thrown = Array.from({ length: COUNT }, () => svg.add('rect', { width: SW - 1.5, height: 15, rx: 5, class: 'c solid' }));

  const plot = stage.plot({ svg, x: [0, 12.5], y: [0, 5], box: [30, 128, 344, 290], xStep: 2, yStep: 1, xName: '', yName: 'speed, m/s' });
  svg.add('text', { x: 344, y: H - 1, class: 'end' }, 'stones thrown');
  const old = plot.inside.add('path', { class: 'f dashed bold' }), now = plot.inside.add('path', { class: 'd heavy' }), fill = plot.inside.add('path', { class: 'd area plain' }), oldEnd = plot.over.add('text', { x: 342, y: plot.top + 12, class: 'end' }), dots = Array.from({ length: COUNT }, () => plot.inside.add('circle', { r: 4.5, class: 'd dot' }));
  const stairs = (list) => list.map(([n, s], i) => `${i ? `H${round(plot.X(n), 1)}V` : `M${plot.X(0)} `}${round(plot.Y(s), 1)}`).join('');

  const edge = () => X0 + (gone + grab) * SW;
  function draw() {
    const left = COUNT - gone;
    let d = '';
    for (let x = 20 - (slid * 40) % 40; x < W; x += 40) d += `M${round(x, 1)} ${ICE + 3}l-7 7`;
    svg.set(ticks, { d });
    stones.forEach((s, i) => { svg.show(s, i >= gone); svg.set(s, { class: i < gone + grab ? 'c solid' : 'b solid' }); });
    for (const e of [reach, halo, grip]) svg.show(e, left > 0);
    svg.set(reach, { d: `M${X0 + gone * SW} ${ICE - 40}V${ICE - 46}H${edge()}V${ICE - 40}M${edge()} ${ICE - 46}V${KNOB}` });
    for (const e of [halo, grip]) svg.set(e, { cx: edge() });
    arrow.to(258, ICE - 34, 258 + v * 23, ICE - 34);
    svg.set(speed, {}, `${say(v, 2)} m/s`);
    thrown.forEach((s, i) => { const here = fly && i < fly.k; svg.show(s, here); if (here) svg.set(s, { x: round(X0 + (gone - fly.k + i) * SW - fly.t * 420, 1), y: round(ICE - 34 - 40 * fly.t + 130 * fly.t ** 2, 1) }); });
    svg.set(now, { d: stairs(road) });
    svg.set(fill, { d: throws() ? `${stairs(road)}V${plot.Y(0)}H${plot.X(0)}Z` : '' });
    dots.forEach((c, i) => { const p = road[i + 1]; svg.show(c, p); if (p) svg.set(c, { cx: plot.X(p[0]), cy: round(plot.Y(p[1]), 1) }); });
    svg.show(old, before); svg.show(oldEnd, before && before.at(-1)[0] === COUNT);
    if (before) { const [, s] = before.at(-1); svg.set(old, { d: stairs(before) }); svg.set(oldEnd, {}, `dashed: before, ${say(s, 2)} m/s`); }
  }
  stage.motion((s) => { if (fly) { fly.t += s; if (fly.t > 0.65) fly = null; } slid += v * s * 0.5; if (v || fly) draw(); });
  stage.drawn(draw);
  stage.numbers(() => (gone < COUNT ? `On the sled **${on()} kg** | this throw [c:${grab * STONE} kg], gains [d:${say(gain(), 2)} m/s]` : `No stone is left | **${throws()}** ${throws() === 1 ? 'throw' : 'throws'} gave [d:${say(v, 2)} m/s]`));
  const set = (k) => { grab = limit(Math.round(k), 1, Math.max(1, COUNT - gone)); };
  stage.handle({
    at: () => [edge(), KNOB], way: 'sideways', to: (x) => set((x - X0) / SW - gone),
    axes: [{ label: 'How many stones you throw at once', min: 1, max: COUNT, step: 1, get: () => grab, set, say: (k) => `${k}` }],
  });
  stage.buttons([['Throw', toss], ['Load them again', again]]);
  const done = () => gone === COUNT, go = (k) => () => { again(); while (!done()) { set(k); toss(); } fly = null; stage.update(); };
  return {
    checks: { all: () => done() && throws() === 1, parts: () => done() && throws() > 1, single: () => done() && throws() === COUNT },
    solve: { all: go(12), parts: go(4), single: go(1) },
    film: {
      all: (film) => film.press('Throw', 0.8),
      parts: async (film) => { await film.press('Load them again'); await film.set(0, 4); for (let i = 0; i < 3; i++) await film.press('Throw', 0.4); },
      single: async (film) => { await film.press('Load them again', 0.1); await film.set(0, 1); for (let i = 0; i < COUNT; i++) await film.press('Throw', 0); },
    },
  };
});
