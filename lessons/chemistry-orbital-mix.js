// Hybrids: two bonds of an atom, and the orbitals that point along them, mixed from its s and its p. A finger opens the
// angle, and the share of s in each goes with it: that share says how many such orbitals there can be.
visual('chemistry-orbital-mix', (stage) => {
  const RIGHT = 90, WHOLE = 180, NAMES = [[109.47, 4, 'sp³'], [120, 3, 'sp²'], [180, 2, 'sp']];
  let angle = 98;
  /** Two equal hybrids at an angle must not contain each other. That fixes the part of s: cos(angle) = -s / (1 - s). */
  const share = (deg = angle) => { const c = Math.cos(deg * TAU / 360); return deg <= RIGHT ? 0 : c / (c - 1); };
  // The size of the wave at a distance r is r·e^(-1.625 r), Slater's for carbon, r in Bohr radii. The outline is where it has one value.
  const Z = 1.625, EDGE = 0.1, UNIT = 36;
  const wave = (r) => r * Math.exp(-Z * r);
  /** Between which two distances the wave is above the edge, when a direction makes it `much` times as large. */
  function span(much) {
    const goal = EDGE / Math.abs(much), top = 1 / Z;
    if (wave(top) <= goal) return null;
    const find = (a, b) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((wave(m) > goal) === (wave(b) > goal)) b = m; else a = m; } return (a + b) / 2; };
    return [find(0, top), find(top, 9)];
  }
  /** The outline of one hybrid that points up: the large lobe, or the small one behind (back), whose wave has the other sign. */
  function lobe(s, back) {
    const outer = [], inner = [], a = Math.sqrt(s), b = Math.sqrt(3 * (1 - s));
    for (let k = -180; k <= 180; k += 3) {
      const t = (k + (back ? 180 : 0)) * TAU / 360, much = a + b * Math.cos(t), r = (much > 0) !== back && span(much);
      if (!r) continue;
      const p = (d) => [Math.sin(t) * d * UNIT, -Math.cos(t) * d * UNIT];
      outer.push(p(r[1])); inner.unshift(p(r[0]));
    }
    const all = [...outer, ...inner];
    return all.length > 2 ? `M${all.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z` : '';
  }
  const W = 360, H = 306, CX = 180, CY = 128, FAR = 128, BAR = [24, 336, 238, 36];
  const svg = stage.svg(W, H, 'An atom with two orbitals that point to its neighbors, and a bar that shows how its s orbital is shared out');
  const bonds = [0, 1].map(() => svg.add('line', { x1: CX, y1: CY, class: 'dashed' }));
  const backs = [0, 1].map(() => svg.add('path', { class: 'c area' })), fronts = [0, 1].map(() => svg.add('path', { class: 'a area bold' }));
  const arc = svg.add('path', { class: 'b bold' }), words = svg.add('text', { class: 'b strong middle' });
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'dot' });
  const others = [0, 1].map(() => svg.add('circle', { r: 11, class: 'd grip' }));
  const halo = svg.add('circle', { r: 17, class: 'd halo' });
  svg.add('text', { x: BAR[0], y: BAR[2] - 9 }, 'the one s orbital, shared out');
  const bar = svg.group();
  const place = (side, r) => { const t = angle * TAU / 720; return [CX + side * Math.sin(t) * r, CY - Math.cos(t) * r]; };
  const kindOf = () => NAMES.find(([deg]) => Math.abs(deg - angle) < 0.6);
  function draw() {
    const s = share(), front = lobe(s, false), back = lobe(s, true);
    [-1, 1].forEach((side, i) => {
      const [x, y] = place(side, FAR), turned = `translate(${CX} ${CY}) rotate(${round(side * angle / 2, 2)})`;
      svg.set(bonds[i], { x2: x, y2: y });
      svg.set(fronts[i], { d: front, transform: turned });
      svg.set(backs[i], { d: back, transform: turned });
      svg.set(others[i], { cx: x, cy: y });
    });
    const [hx, hy] = place(1, FAR), [ax, ay] = place(-1, 22), [bx, by] = place(1, 22);
    svg.set(halo, { cx: hx, cy: hy });
    svg.set(arc, { d: `M${ax} ${ay}A22 22 0 0 1 ${bx} ${by}` });
    svg.set(words, { x: CX, y: 24 }, `${say(angle, 1)}°`);
    // The s orbital is one whole. Each hybrid takes its share, and there are as many as fit.
    bar.clear();
    const [x0, x1, y, h] = BAR, wide = (x1 - x0) * s, fit = s ? Math.floor(1 / s + 0.02) : 0;
    bar.add('rect', { x: x0, y, width: x1 - x0, height: h, rx: 4, class: 'axis' });
    for (let i = 0; i < Math.min(fit, 40); i++) bar.add('rect', { x: x0 + i * wide, y, width: Math.min(wide, x1 - x0 - i * wide), height: h, rx: 4, class: i < 2 ? 'a area bold' : 'f area dashed' });
    if (wide > 52) for (let i = 0; i < fit; i++) bar.add('text', { x: x0 + (i + 0.5) * wide, y: y + 23, class: `middle ${i < 2 ? 'a strong' : ''}` }, `${say(s * 100, 0)}%`);
    const rest = 1 - fit * s, k = kindOf();
    bar.add('text', { x: CX, y: y + h + 20, class: 'middle' }, !s ? 'no s in them: two pure p orbitals' : k ? `${k[1]} equal orbitals use it up: ${k[2]}` : `room for ${fit} such orbitals, and ${say(rest * 100, 0)}% is left over`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:angle] ${is(angle, 1)}° | [a:s in each] ${is(share() * 100, 0)}%`);
  const open = (deg) => { angle = limit(deg, RIGHT, WHOLE); for (const [d] of NAMES) if (Math.abs(angle - d) < 0.8) angle = d; };
  stage.handle({
    at: () => place(1, FAR),
    to: (x, y) => open(2 * Math.atan2(Math.max(x - CX, 1), CY - y) * 360 / TAU),
    axes: [{ label: 'Angle between the two bonds', min: RIGHT, max: WHOLE, step: 0.5, get: () => angle, set: open, say: (v) => `${say(v, 1)}°` }],
  });
  const near = (n) => () => { const k = kindOf(); return !!k && k[1] === n; }, go = (i) => () => { open(NAMES[i][0]); stage.update(); };
  return { checks: { four: near(4), three: near(3), two: near(2) }, solve: { four: go(0), three: go(1), two: go(2) } };
});
