// Heat and temperature: two columns, as wide as they can hold heat and as high as they are warm. Mixed, they come to one height.
visual('physics-heat-as-area', (stage) => {
  // Heat for 1 kg and 1 °C, in kJ.
  const HOLDS = [4.2, 0.45], NAMES = ['Water', 'Iron'];
  const cold = { kg: 1, t: 20 }, hot = { kg: 1, t: 80 };
  let kind = 0, mixed = false, part = 0; // part: how much of the way to the common height is done
  const wide = (it) => it.kg * (it === hot ? HOLDS[kind] : HOLDS[0]);
  const common = () => (wide(cold) * cold.t + wide(hot) * hot.t) / (wide(cold) + wide(hot));
  const moved = () => Math.abs(wide(hot) * (hot.t - common()));

  const W = 360, H = 292, FLOOR = 262, PER = 2.3, KJ = 11.6, MID = 180, Y = (t) => FLOOR - t * PER;
  const svg = stage.svg(W, H, 'Two columns side by side. The width says how much heat each takes for one degree, the height is its temperature');
  for (const t of [0, 50, 100]) {
    svg.add('line', { x1: 28, x2: W - 28, y1: Y(t), y2: Y(t), class: t ? 'grid' : 'axis' });
    svg.add('text', { x: 28, y: Y(t) + (t ? -5 : 17) }, `${t} °C`);
  }
  const shapes = [[cold, 'a', -1], [hot, 'c', 1]].map(([it, color, side]) => ({
    it, side, color, x: side < 0 ? 15 : W - 15,
    body: svg.add('rect', { class: `${color} area` }), change: svg.add('rect', { class: `${color} dashed bold` }),
    level: svg.add('path', { class: `${color} dashed` }), name: svg.add('text', { y: FLOOR + 17, class: `${color} strong middle` }),
    grip: svg.add('circle', { r: 8, class: `${color} grip` }), halo: svg.add('circle', { r: 14, class: `${color} halo` }),
  }));
  const wall = svg.add('path', { d: `M${MID} ${FLOOR}V${Y(108)}`, class: 'heavy' });
  const result = svg.add('text', { class: 'strong end' }), same = svg.add('path', { class: 'e heavy' });
  function draw() {
    const to = common();
    for (const { it, side, x, body, change, level, name, grip, halo } of shapes) {
      const w = wide(it) * KJ, now = it.t + (to - it.t) * part, left = side < 0 ? MID - w : MID;
      svg.set(body, { x: left, y: Y(now), width: w, height: now * PER });
      svg.set(change, { x: left, y: Y(Math.max(now, it.t)), width: w, height: Math.abs(now - it.t) * PER });
      svg.show(change, part > 0.05 && Math.abs(now - it.t) > 0.5);
      svg.set(level, { d: `M${x} ${Y(it.t)}H${side < 0 ? left : left + w}` });
      svg.set(name, { x: side < 0 ? MID - 78 : MID + 82 }, it === hot ? `${NAMES[kind]}, ${it.kg} kg` : `Water, ${it.kg} kg`);
      for (const e of [grip, halo]) svg.set(e, { cx: x, cy: Y(it.t) });
    }
    svg.show(wall, !mixed);
    for (const e of [result, same]) svg.show(e, mixed && part > 0.99);
    svg.set(same, { d: `M${MID - wide(cold) * KJ} ${Y(to)}H${MID + wide(hot) * KJ}` });
    svg.set(result, { x: MID - 7, y: Y(to) - 9 }, `${exact(to, 1) ? '' : '≈ '}${say(to, 1)} °C`);
  }
  const motion = stage.motion((s) => { part = Math.min(1, part + s * 1.1); if (part >= 1) motion.rest(); stage.update(); }, { go: false });
  const apart = () => { motion.rest(); mixed = false; part = 0; };
  const mix = () => { mixed = true; part = stage.calm ? 1 : 0; if (!stage.calm) motion.go(); };
  stage.drawn(draw);
  stage.numbers(() => `[a:${say(cold.t)} °C] and [c:${say(hot.t)} °C] | ${mixed && part >= 1 ? `heat moved ${is(moved(), 0)} kJ` : 'not mixed'}`);
  for (const [it, label] of [[cold, 'Temperature on the left'], [hot, 'Temperature on the right']]) {
    const set = (t) => { const to = limit(Math.round(t), 0, 100); if (to !== it.t) { it.t = to; apart(); } };
    stage.handle({
      at: () => [it === cold ? 15 : W - 15, Y(it.t)], way: 'upright', to: (x, y) => set((FLOOR - y) / PER),
      axes: [{ label, min: 0, max: 100, step: 1, get: () => it.t, set, say: (t) => `${t} degrees Celsius` }],
    });
  }
  stage.stepper({ label: 'Water on the left', color: 'a', min: 1, max: 3, get: () => cold.kg, set: (v) => { cold.kg = v; apart(); }, say: (v) => `${v} kg` });
  stage.stepper({ label: 'On the right', color: 'c', min: 1, max: 3, get: () => hot.kg, set: (v) => { hot.kg = v; apart(); }, say: (v) => `${v} kg` });
  stage.choice({ label: 'On the right is', options: NAMES, get: () => kind, set: (i) => { kind = i; apart(); } });
  stage.buttons([[() => (mixed ? 'Apart again' : 'Let them touch'), () => (mixed ? apart() : mix())]]);
  const set = (a, s, b, t, k) => () => { apart(); [cold.kg, cold.t, hot.kg, hot.t, kind] = [a, s, b, t, k]; mixed = true; part = 1; stage.update(); };
  const done = () => mixed && part >= 1, near = (v, by = 0.55) => Math.abs(common() - v) < by;
  return {
    checks: {
      forty: () => done() && kind === 0 && cold.t === 20 && hot.t === 80 && near(40),
      iron: () => done() && kind === 1 && cold.kg === 1 && hot.kg === 1 && cold.t === 20 && hot.t === 80,
      thirty: () => done() && kind === 1 && cold.kg === 1 && cold.t === 20 && near(30),
    },
    solve: { forty: set(2, 20, 1, 80, 0), iron: set(1, 20, 1, 80, 1), thirty: set(1, 20, 2, 77, 1) },
  };
});
