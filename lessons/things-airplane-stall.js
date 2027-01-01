// A small airplane from the side, with two things to turn: where it points, and where it flies. The angle between the two decides whether the air follows the wing.
visual('things-airplane-stall', (stage) => {
  const DEG = TAU / 360, LIMIT = 15, W = 360, H = 312, C = [136, 162], NOSE = 116, WAY = 174;
  let nose = 4, way = 0;
  /** How steeply the air meets the wing. */
  const angle = () => nose - way, stalled = () => angle() > LIMIT;
  /** The lift at one speed, as a share of the most there is: it grows with the angle and falls off behind the limit. */
  const lift = (a = angle()) => (a <= LIMIT ? (a + 5) / (LIMIT + 5) : Math.max(0.5, 1 - (a - LIMIT) * 0.07));
  const turn = ([x, y], a) => [C[0] + x * Math.cos(a * DEG) + y * Math.sin(a * DEG), C[1] - x * Math.sin(a * DEG) + y * Math.cos(a * DEG)];
  const path = (list, close = '') => `M${list.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}${close}`;

  const svg = stage.svg(W, H, 'A small airplane from the side. One arrow shows where it flies, a line where its nose points, and thin lines how the air passes its wing');
  svg.add('path', { d: `M8 ${C[1]}H${W - 8}`, class: 'f dashed' });
  const horizon = svg.add('text', { x: W - 8, y: C[1] + 17, class: 'end' }, 'horizon');
  const plane = svg.group(), F = (d, c = 'f area') => plane.add('path', { d, class: c });
  // High wing, as on many small airplanes. Around its center, nose to the right.
  const skin = F('M94 2C92 -8 84 -13 66 -14L44 -16L30 -31L-14 -31L-34 -14L-92 -7L-106 -42H-120L-112 2L-40 20Q10 28 62 22Q90 18 94 2Z');
  F('M41 -14L28 -28H8V-12Z', 'a area');
  F('M2 -12V-28H-12L-27 -13Z', 'a area');
  F('M-88 -4H-122', 'f heavy');
  F('M28 23L34 40M-16 24L-22 40', 'f bold');
  for (const x of [36, -24]) plane.add('circle', { cx: x, cy: 44, r: 8, class: 'f solid' });
  F('M98 -24V26', 'f heavy');
  const wing = F('M36 -37C32 -46 12 -47 -6 -43L-44 -32L-6 -32C14 -31 34 -31 36 -37Z', 'e area bold');
  const air = svg.add('path', { class: 'a', style: 'stroke-width:2' }), swirl = svg.add('path', { class: 'c bold' });
  const line = svg.add('path', { class: 'e bold' }), arrow = svg.arrow('d heavy'), arc = svg.add('path', { class: 'bold' }), size = svg.add('text', { class: 'strong middle' });
  const up = svg.arrow('a heavy'), upText = svg.add('text', { class: 'a strong middle', style: 'paint-order:stroke;stroke:var(--card);stroke-width:5;stroke-linejoin:round' }, 'lift'), says = svg.add('text', { x: 10, y: 24, class: 'strong' }), second = svg.add('text', { x: 10, y: 43 });
  const grips = ['e', 'd'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const names = [svg.add('text', { class: 'e middle' }, 'nose'), svg.add('text', { class: 'd middle' }, 'flies here')];

  function draw() {
    const a = angle(), off = stalled();
    svg.set(plane.root, { transform: `translate(${C[0]} ${C[1]}) rotate(${round(-nose)})` });
    svg.set(wing, { class: `${off ? 'c' : 'e'} area bold` });
    // The air comes from where the airplane flies to. Places are counted along its way: u forward, v up, from the wing's middle.
    const [mx, my] = turn([-4, -38], nose), at = (u, v) => [mx + u * Math.cos(way * DEG) - v * Math.sin(way * DEG), my - u * Math.sin(way * DEG) - v * Math.cos(way * DEG)];
    /** The upper side of the wing at u, in the same directions. */
    const chord = (u) => Math.tan(a * DEG) * u, top = (u) => chord(u) + 11 * Math.max(0, 1 - (u / 42) ** 2);
    let d = '';
    /** Three times the middle of each place and its neighbors, so that no line has a corner. */
    const smooth = (list) => { for (let k = 0; k < 3; k++) list = list.map((p, i) => (i && i < list.length - 1 ? p.map((v, j) => (list[i - 1][j] + 2 * v + list[i + 1][j]) / 4) : p)); return list; };
    for (const [i, h] of [5, 15, 27].entries()) {
      const list = [];
      for (let u = 84; u >= -96; u -= 6) {
        const in2 = limit(u, -40, 40), fade = u > 40 ? Math.exp(-(((u - 40) / 26) ** 2)) : u < -40 ? 1 : 1, near = Math.exp(-i * 0.35);
        // While it follows, the air takes the slope of the wing and leaves downward. Broken off, it goes on straight from the front edge.
        const free = off ? top(36) + Math.min(0, (36 - Math.max(u, -96)) * -0.02) : u < -40 ? top(-40) + (u + 40) * Math.tan(a * DEG) * 0.55 : top(in2);
        const v = u > 40 ? top(40) * fade : free;
        list.push(at(u, h + v * near));
      }
      d += path(smooth(list));
    }
    const under = [];
    for (let u = 84; u >= -96; u -= 6) { const v = u > 40 ? chord(40) * Math.exp(-(((u - 40) / 26) ** 2)) : u < -40 ? chord(-40) + (u + 40) * Math.tan(a * DEG) * 0.5 : chord(u); under.push(at(u, v - 9)); }
    svg.set(air, { d: d + path(smooth(under)) });
    svg.show(horizon, way < -12 || way > 6);
    // Where the air has broken off: eddies between the wing and the stream that went straight on.
    let s = '';
    if (off) for (const [u, r, way2] of [[2, 6, 1], [-22, 9, -1], [-50, 11, 1], [-82, 12, -1]]) {
      const v = (top(36) + Math.max(chord(u), chord(-50))) / 2 + 1, n = 22;
      s += path(Array.from({ length: n }, (_, i) => { const t = i / n * TAU * 1.5, q = r * (0.25 + 0.75 * i / n); return at(u + q * Math.cos(t * way2), v + q * Math.sin(t * way2)); }));
    }
    svg.set(swirl, { d: s });
    const tip = turn([NOSE, 0], nose), end = turn([WAY, 0], way);
    svg.set(line, { d: path([turn([98, 0], nose), turn([150, 0], nose)]) });
    arrow.to(...turn([60, 0], way), ...turn([WAY - 9, 0], way), 14);
    const r = 142, n = 14, low = Math.min(nose, way), high = Math.max(nose, way);
    svg.set(arc, { d: high - low > 1 ? path(Array.from({ length: n + 1 }, (_, i) => turn([r, 0], low + (high - low) * i / n))) : '', class: `${off ? 'c' : ''} bold` });
    const t = turn([r + 6, 0], (nose + way) / 2);
    svg.show(size, Math.abs(a) >= 12);
    svg.set(size, { x: t[0] + 12, y: t[1] + 5, class: `strong middle ${off ? 'c' : ''}` }, `${say(a, 0)}°`);
    const [lx, ly] = turn([4, -46], nose), l = Math.max(0, lift()) * 62, u = at(0, 0), v = at(0, l), dir = [v[0] - u[0], v[1] - u[1]];
    up.to(lx, ly, lx + dir[0], ly + dir[1], 13);
    svg.set(upText, { x: lx + dir[0] - 22, y: ly + dir[1] + 8 });
    grips[0].forEach((e) => svg.set(e, { cx: tip[0], cy: tip[1] }));
    grips[1].forEach((e) => svg.set(e, { cx: end[0], cy: end[1] }));
    const above = nose >= way;
    svg.set(names[0], { x: tip[0] - 2, y: tip[1] + (above ? -20 : 30) });
    svg.set(names[1], { x: limit(end[0], 40, W - 34), y: end[1] + (above ? 31 : -21) });
    svg.set(says, { class: `strong ${off ? 'c' : ''}` }, off ? 'Stall' : 'The air follows the wing');
    svg.set(second, {}, off ? 'the air has left the wing' : '');
  }
  stage.drawn(draw);
  stage.numbers(() => `Nose ${say(Math.abs(nose))}° ${nose < 0 ? 'down' : 'up'} | flies ${way ? `${say(Math.abs(way))}° ${way < 0 ? 'down' : 'up'}` : 'level'} | The air meets the wing at **${say(angle())}°**`);
  const LOW = -4, HIGH = 32;
  const point = (v) => { nose = limit(Math.round(v), Math.max(-34, way + LOW), Math.min(44, way + HIGH)); };
  const go = (v) => { way = limit(Math.round(v), -34, 26); nose = limit(nose, way + LOW, way + HIGH); };
  const bend = (x, y) => Math.atan2(C[1] - y, Math.max(20, x - C[0])) / DEG;
  stage.handle({
    at: () => turn([NOSE, 0], nose), to: (x, y) => point(bend(x, y)),
    axes: [{ label: 'Where the nose points', min: -34, max: 44, step: 1, get: () => nose, set: point, say: (v) => `${say(Math.abs(v))} degrees ${v < 0 ? 'down' : 'up'}` }],
  });
  stage.handle({
    at: () => turn([WAY, 0], way), to: (x, y) => go(bend(x, y)),
    axes: [{ label: 'Where the airplane flies', min: -34, max: 26, step: 1, get: () => way, set: go, say: (v) => `${say(Math.abs(v))} degrees ${v < 0 ? 'down' : 'up'}` }],
  });
  const put = (n, w) => () => { way = w; nose = n; stage.update(); };
  return {
    checks: {
      stall: () => stalled() && Math.abs(way) <= 3,
      again: () => Math.abs(way) <= 3 && angle() >= -1 && angle() <= 10,
      low: () => stalled() && nose <= 0,
      climb: () => !stalled() && nose >= 20,
    },
    solve: { stall: put(20, 0), again: put(5, 0), low: put(-3, -24), climb: put(24, 16) },
    film: {
      stall: async (f) => { await f.set(0, 20); await f.wait(0.6); },
      low: async (f) => { await f.set(1, -24); await f.set(0, -3); },
      climb: async (f) => { await f.set(1, 16); await f.set(0, 24); },
    },
  };
});
