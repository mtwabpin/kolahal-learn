// Two gases side by side, each under a lid that a finger lifts. The same room holds the same number of molecules, but a balance
// below shows that they don't weigh the same.
visual('chemistry-gas-same-room', (stage) => {
  const MOLAR = 24, GASES = [['CH₄', 'Methane', 16, 7], ['O₂', 'Oxygen', 32, 7.5], ['CO₂', 'Carbon dioxide', 44, 8]];
  let kind = 2;
  const liters = [12, 12], mass = (k) => liters[k] / MOLAR * (k ? GASES[kind][2] : 4);
  const fill = (k, v) => { liters[k] = limit(Math.round(v / 2) * 2, 2, 48); };
  const even = () => Math.abs(mass(0) - mass(1)) < 1e-9;

  const LEFT = [26, 216], WIDE = 118, BASE = 194, Y = (v) => BASE - v * 3.5;
  const svg = stage.svg(360, 312, 'Two cylinders with a gas each, and a balance that compares what the two gases weigh');
  // A dot stands for a twelfth of a mole, and each has 2 liters for itself: so each 2 liters of height hold one.
  const all = [0, 1].map((k) => {
    const g = svg.group(), x = LEFT[k], c = k ? 'b' : 'a';
    const inside = g.add('rect', { x, width: WIDE, class: `${c} area plain`, style: 'fill-opacity:.12' });
    const dots = Array.from({ length: 24 }, (_, i) => g.add('circle', { cx: x + 12 + ((i * 0.618 + k * 0.3) % 1) * (WIDE - 24), cy: Y(i * 2 + 1), class: `${c} solid plain` }));
    g.add('path', { d: `M${x} ${Y(48) - 4}V${BASE}H${x + WIDE}V${Y(48) - 4}`, class: 'bold' });
    const lid = g.add('rect', { x: x + 2, width: WIDE - 4, height: 8, rx: 3, class: `${c} solid plain` });
    return { inside, dots, lid, halo: g.add('circle', { cx: x + WIDE / 2, r: 14, class: `${c} halo` }), grip: g.add('circle', { cx: x + WIDE / 2, r: 8, class: `${c} grip` }) };
  });
  for (const v of [0, 24, 48]) {
    svg.add('text', { x: 180, y: Y(v) + 5, class: 'middle' }, v ? `${v} L` : '0');
    for (const s of [-1, 1]) svg.add('line', { x1: 180 + s * 20, x2: 180 + s * 33, y1: Y(v), y2: Y(v), class: 'axis' });
  }
  svg.add('path', { d: 'M180 232L168 302H192Z', class: 'f area' });
  const beam = svg.add('path', { class: 'heavy' });
  const pans = [0, 1].map((k) => ({ weight: svg.add('rect', { rx: 4, class: `${k ? 'b' : 'a'} dot` }), line: svg.add('path', { class: 'bold' }), name: svg.add('text', { class: `${k ? 'b' : 'a'} strong middle` }) }));
  function draw() {
    all.forEach(({ inside, dots, lid, halo, grip }, k) => {
      const y = Y(liters[k]);
      svg.set(inside, { y, height: BASE - y });
      dots.forEach((e, i) => { svg.show(e, i * 2 < liters[k]); svg.set(e, { r: k ? GASES[kind][3] * 0.62 : 3.4 }); });
      svg.set(lid, { y: y - 8 });
      for (const e of [halo, grip]) svg.set(e, { cy: y - 4 });
    });
    const t = limit((mass(1) - mass(0)) / 30, -1, 1) * 0.16, [c, s] = [Math.cos(t), Math.sin(t)];
    svg.set(beam, { d: `M${180 - 105 * c} ${232 - 105 * s}L${180 + 105 * c} ${232 + 105 * s}` });
    pans.forEach(({ weight, line, name }, k) => {
      const x = 180 + (k ? 105 : -105) * c, y = 232 + (k ? 105 : -105) * s + 42, a = 4 * Math.sqrt(mass(k));
      svg.set(line, { d: `M${x - 30} ${y}H${x + 30}L${x} ${y - 42}Z` });
      svg.set(weight, { x: x - a / 2, y: y - a, width: a, height: a });
      svg.set(name, { x, y: y + 18 }, `${say(mass(k), 1)} g`);
    });
  }
  stage.drawn(draw);
  const moles = (k) => is(liters[k] / MOLAR);
  stage.numbers(() => `[a:He]: ${liters[0]} L, ${moles(0).replace('= ', '')} mol | [b:${GASES[kind][0]}]: ${liters[1]} L, ${moles(1).replace('= ', '')} mol`);
  [0, 1].forEach((k) => stage.handle({
    at: () => [LEFT[k] + WIDE / 2, Y(liters[k]) - 4], way: 'upright', to: (x, y) => fill(k, (BASE - y - 4) / 3.5),
    axes: [{ label: k ? 'The gas on the right' : 'Helium', min: 2, max: 48, step: 2, get: () => liters[k], set: (v) => fill(k, v), say: (v) => `${v} liters` }],
  }));
  stage.choice({ label: 'The gas on the right', options: GASES.map((g) => g[0]), get: () => kind, set: (v) => { kind = v; } });
  const set = (a, b, k) => () => { [liters[0], liters[1], kind] = [a, b, k]; stage.update(); };
  return {
    checks: { mole: () => liters[0] === 24, many: () => liters[0] === 24 && liters[1] === 24 && kind === 2, heavy: () => liters[0] === 24 && kind === 0 && even() },
    solve: { mole: () => { liters[0] = 24; stage.update(); }, many: set(24, 24, 2), heavy: set(24, 6, 0) },
  };
});
