// The molecules of two equal atoms from Li₂ to Ne₂. A finger walks along the row of outer electrons: the levels fill from below, the newest electron's
// orbital is drawn, and a magnet shows whether electrons are single.
visual('chemistry-mo-fill-row', (stage) => {
  let n = 2;
  const A0 = 52.918, ZETA = 1.95, R = 110 / A0;
  /** The levels in the order of filling: name, places, whether an electron there binds (1) or loosens (−1), the waves of the two atoms. */
  const level = {
    s: { name: 'σ', from: '2s', wave: 's', sign: 1, bond: 1 }, sx: { name: 'σ*', from: '2s', wave: 's', sign: -1, bond: -1 },
    p: { name: 'π', from: '2p', wave: 'x', sign: 1, bond: 1, two: true }, z: { name: 'σ', from: '2p', wave: 'z', sign: -1, bond: 1 },
    px: { name: 'π*', from: '2p', wave: 'x', sign: -1, bond: -1, two: true }, zx: { name: 'σ*', from: '2p', wave: 'z', sign: 1, bond: -1 },
  };
  // Up to nitrogen the π pair lies lower than the σ of 2p, from oxygen on higher.
  const ladder = (k = n) => [level.s, level.sx, ...(k <= 10 ? [level.p, level.z] : [level.z, level.p]), level.px, level.zx];
  /** The electrons of each box: lowest first, and in two equal boxes single first. */
  function filled(k = n) {
    let left = k;
    return ladder(k).map((l) => { const here = Math.min(left, l.two ? 4 : 2); left -= here; return l.two ? [Math.ceil(here / 2), Math.floor(here / 2)] : [here]; });
  }
  const order = (k) => filled(k).reduce((sum, boxes, i) => sum + ladder(k)[i].bond * boxes.reduce((a, b) => a + b, 0), 0) / 2;
  const single = (k = n) => filled(k).flat().filter((e) => e === 1).length;
  const NAMES = { 2: 'Li₂', 4: 'Be₂', 6: 'B₂', 8: 'C₂', 10: 'N₂', 11: 'O₂⁺', 12: 'O₂', 13: 'O₂⁻', 14: 'F₂', 16: 'Ne₂' };
  /** The outline of where a field is above a level: [v] has its values at nx by ny points, `step` units apart, and none at the edge is above it. */
  function outline(v, nx, ny, step, level) {
    const next = new Map(), places = new Map(), D = [0, 1, nx + 1, nx];
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = j * nx + i, over = D.map((d) => v[o + d] > level), edges = [2 * o, 2 * o + 3, 2 * (o + nx), 2 * o + 1];
      for (let k = 0; k < 4; k++) {
        if (!over[k] || over[(k + 1) % 4]) continue;
        // Out of the area over this side: the line goes on at the side where the area was entered.
        let p = k;
        while (over[p]) p = (p + 3) % 4;
        next.set(edges[k], edges[p]);
      }
    }
    for (const e of next.keys()) {
      const o = e >> 1, up = e & 1, a = v[o], b = v[o + (up ? nx : 1)], t = (level - a) / (b - a), i = o % nx, j = (o - i) / nx;
      places.set(e, `${((i + (up ? 0 : t)) * step).toFixed(1)} ${((j + (up ? t : 0)) * step).toFixed(1)}`);
    }
    let d = '';
    for (const first of places.keys()) {
      if (!next.has(first)) continue;
      const ring = [];
      for (let e = first; next.has(e);) { ring.push(places.get(e)); const n = next.get(e); next.delete(e); e = n; }
      d += `M${ring.join('L')}Z`;
    }
    return d;
  }
  const W = 360, H = 328, STEP = 4, NX = 41, NY = 28, OX = 190, OY = 4, LEVELS = [0.17, 0.3, 0.5, 0.75], UNIT = 22;
  const svg = stage.svg(W, H, 'Levels of a molecule with their electrons, the orbital of the newest electron, a drop at a magnet, and the order of the bond for each number of electrons');
  const picture = svg.group({ transform: `translate(${OX} ${OY})` });
  const clouds = LEVELS.map(() => [picture.add('path', { class: 'a area plain' }), picture.add('path', { class: 'c area plain' })]);
  const cores = [-1, 1].map((s) => picture.add('circle', { cx: 80 + s * R * UNIT / 2, cy: 54, r: 4, class: 'dot' }));
  const pictureName = svg.add('text', { x: 270, y: 126, class: 'middle' });
  // The magnet, with the drop between its poles or under them.
  for (const [x, t] of [[212, 'N'], [298, 'S']]) { svg.add('rect', { x, y: 140, width: 30, height: 44, rx: 4, class: 'f area bold' }); svg.add('text', { x: x + 15, y: 167, class: 'middle strong' }, t); }
  const drop = svg.add('path', { class: 'a area bold' });
  const levels = svg.group(), row = svg.group();
  const X = (k) => 24 + (k - 2) * 22.2, BASE = 290, TALL = 20;
  const halo = svg.add('circle', { cy: BASE, r: 16, class: 'e halo' }), grip = svg.add('circle', { cy: BASE, r: 9, class: 'e grip' });
  const top = () => { const f = filled(), i = f.findLastIndex((b) => b[0]); return ladder()[i]; };
  const wave = (kind, x, y) => { const r = Math.hypot(x, y), g = Math.exp(-ZETA * r) * 2; return kind === 's' ? r * g : kind === 'x' ? -y * g : x * g; };
  function draw() {
    levels.clear(); row.clear();
    const L = ladder(), f = filled(), here = top();
    L.forEach((l, i) => {
      const y = 200 - i * 36, c = l.bond > 0 ? 'd' : 'c', boxes = l.two ? [76, 110] : [93];
      levels.add('text', { x: 50, y: y + 5, class: `${c} strong middle` }, l.name);
      levels.add('text', { x: 158, y: y + 5, class: 'middle' }, l.from);
      boxes.forEach((x, k) => {
        levels.add('rect', { x, y: y - 13, width: 30, height: 26, rx: 4, class: `${c} ${l === here ? 'area bold' : ''}`, style: l === here ? null : 'fill:none' });
        for (let e = 0; e < f[i][k]; e++) { const a = levels.arrow('bold'), ax = x + (f[i][k] === 1 ? 15 : 10 + e * 10); if (e) a.to(ax, y - 9, ax, y + 10, 7); else a.to(ax, y + 9, ax, y - 10, 7); }
      });
    });
    levels.add('text', { x: 6, y: 205 }, 'low');
    levels.add('text', { x: 6, y: 25 }, 'high');
    const v = new Float64Array(NX * NY), minus = new Float64Array(NX * NY);
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const x = (i * STEP - 80) / UNIT, y = (j * STEP - 54) / UNIT, k = j * NX + i;
      v[k] = wave(here.wave, x + R / 2, y) + here.sign * wave(here.wave, x - R / 2, y); minus[k] = -v[k];
    }
    const most = Math.max(...v, ...minus); // the outlines are at parts of its largest value
    LEVELS.forEach((l, k) => { svg.set(clouds[k][0], { d: outline(v, NX, NY, STEP, l * most) }); svg.set(clouds[k][1], { d: outline(minus, NX, NY, STEP, l * most) }); });
    svg.set(pictureName, {}, `the newest is in ${here.name}`);
    const held = single() > 0, y = held ? 162 : 200;
    svg.set(drop, { d: held ? `M244 ${y - 13}Q270 ${y - 5} 296 ${y - 13}V${y + 9}Q270 ${y + 21} 244 ${y + 9}Z` : `M270 ${y - 16}C274 ${y - 6} 281 ${y - 1} 281 ${y + 5}A11 11 0 0 1 259 ${y + 5}C259 ${y - 1} 266 ${y - 6} 270 ${y - 16}Z` });
    row.add('line', { x1: 10, x2: 350, y1: BASE, y2: BASE, class: 'axis' });
    for (let k = 2; k <= 16; k++) {
      const o = order(k), now = k === n, even = k % 2 === 0;
      if (o) row.add('rect', { x: X(k) - 8, y: BASE - o * TALL, width: 16, height: o * TALL, rx: 2, class: `${now ? 'e' : 'f'} area ${now ? 'bold' : 'plain'}` });
      if (even) row.add('text', { x: X(k), y: BASE + 31, class: `middle ${now ? 'strong' : ''}` }, NAMES[k]);
    }
    row.add('text', { x: 10, y: 240 }, 'bond order');
    svg.set(halo, { cx: X(n) }); svg.set(grip, { cx: X(n) });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${n}** outer electrons${NAMES[n] ? `: **${NAMES[n]}**` : ''} | bond order **${say(order(n), 1)}** | single: **${single()}**`);
  const walk = (k) => { n = limit(Math.round(k), 2, 16); };
  stage.handle({
    at: () => [X(n), BASE], way: 'sideways', to: (x) => walk((x - 24) / 22.2 + 2),
    axes: [{ label: 'Outer electrons of both atoms', min: 2, max: 16, step: 1, get: () => n, set: walk, say: (v) => `${round(v, 0)} electrons` }],
  });
  const at = (k) => () => !stage.held && n === k, go = (k) => () => { n = k; stage.update(); };
  return { checks: { strong: at(10), magnet: at(12), ion: at(11), none: at(16) }, solve: { strong: go(10), magnet: go(12), ion: go(11), none: go(16) } };
});
