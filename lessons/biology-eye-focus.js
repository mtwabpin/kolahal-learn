// The eye: a finger pulls the lens rounder or flatter, until the light of each point meets on the retina. The back of the eye
// can't move, as a screen could. An eye that is too long needs glasses for what is far away.
visual('biology-eye-focus', (stage) => {
  // In diopters: how much more the lens bends the light than at its flattest, and how much a thing at 25 cm needs.
  const MOST = 8, NEED = [0, 4], TOO_LONG = 2.5;
  let more = 0, thing = 1, eye = 0;
  const long = () => eye > 0, glasses = () => eye === 2;
  /** How much the lens has to bend more for a sharp picture. Under 0 there is no way: it can't get flatter than flat. */
  const needed = () => NEED[thing] + (glasses() ? TOO_LONG : 0) - (long() ? TOO_LONG : 0);
  /** How far the light meets in front of the retina (over 0), or behind it. */
  const off = () => more - needed(), sharp = () => Math.abs(off()) < 0.05;

  const W = 360, H = 318, CX = 222, CY = 108, R = 94, LENS = 170, STEP = 6.4, RETINA = CX + R, GLASS = 90, FRONT = 122;
  const svg = stage.svg(W, H, 'An eye cut open from the side, with a lens in front and the retina at the back. Below, the picture on the retina');
  const blur = svg.add('filter', { id: 'eye-blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blur.append(soft);

  /** The thing that is looked at, 2 units tall around 0 0, or upside down. */
  function look(into, kind) {
    if (kind === 0) {
      into.add('path', { d: 'M-0.1 1V0H0.1V1Z', class: 'b solid plain' });
      into.add('path', { d: 'M0 -1L0.62 0.35H-0.62Z', class: 'd solid plain' });
    } else {
      into.add('rect', { x: -0.72, y: -1, width: 1.44, height: 2, rx: 0.1, style: 'fill:var(--text);stroke:none' });
      into.add('path', { d: 'M-0.34 0.62V-0.62H0.08C0.46 -0.62 0.46 0.06 0.08 0.06H-0.34M0.04 0.06L0.4 0.62', style: 'stroke:var(--card);stroke-width:0.24' });
    }
  }
  const things = [0, 1].map((k) => { const g = svg.group({ transform: `translate(${k ? 24 : 19} ${CY}) scale(26)` }); look(g, k); return g; });
  const far = svg.add('text', { x: 4, y: CY + 48 });
  const ball = svg.add('path', { class: 'f bold', style: 'fill:var(--tile)' }), retina = svg.add('path', { class: 'e', style: 'stroke-width:6' });
  const light = [['c', -1], ['a', 1]].map(([c, side]) => ({ side, fill: svg.add('path', { class: `${c} area plain` }), edge: svg.add('path', { class: c }), dash: svg.add('path', { class: `${c} dashed` }), spot: svg.add('path', { class: c, style: 'stroke-width:5' }) }));
  const glass = svg.add('path', { d: `M${GLASS - 8} ${CY - 46}H${GLASS + 8}Q${GLASS - 4} ${CY} ${GLASS + 8} ${CY + 46}H${GLASS - 8}Q${GLASS + 4} ${CY} ${GLASS - 8} ${CY - 46}Z`, class: 'd area' });
  const lens = svg.add('path', { class: 'b area bold' });
  const iris = [-1, 1].map(() => svg.add('path', { class: 'f', style: 'stroke-width:6' })), muscle = [-1, 1].map(() => svg.add('path', { class: 'c solid' }));
  const halo = svg.add('circle', { cy: CY, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'b grip' });
  svg.add('text', { x: 194, y: CY + 62, class: 'b' }, 'lens');
  svg.add('text', { x: 296, y: 14 }, 'retina');

  // Below: what falls on the retina, and what one sees.
  const LOW = 254, SMALL = 38;
  const discs = [98, 262].map((x, i) => {
    svg.add('circle', { cx: x, cy: LOW, r: SMALL + 4, class: i ? 'f' : 'e bold', style: 'fill:var(--tile)' });
    svg.add('text', { x, y: 314, class: 'middle' }, i ? 'what you see' : 'on the retina');
    const g = svg.group({ filter: 'url(#eye-blur)' });
    return [0, 1].map((k) => { const p = g.group({ transform: `translate(${x} ${LOW}) scale(${i ? 25 : -25})` }); look(p, k); return p; });
  });
  svg.arrow('f bold').to(152, LOW, 208, LOW);
  svg.add('text', { x: 180, y: LOW - 12, class: 'middle' }, 'brain');

  const front = () => 9 + more * 3.5, lensTop = () => 42 - more * 0.7;
  function draw() {
    const back = RETINA + (long() ? TOO_LONG * STEP : 0), wide = back - CX, on = (y) => CX + wide * Math.sqrt(1 - ((y - CY) / R) ** 2);
    svg.set(ball, { d: `M${CX} ${CY - R}A${wide} ${R} 0 0 1 ${CX} ${CY + R}A${R} ${R} 0 0 1 ${CX - R * 0.86} ${CY + R * 0.51}Q${CX - R - 22} ${CY} ${CX - R * 0.86} ${CY - R * 0.51}A${R} ${R} 0 0 1 ${CX} ${CY - R}Z` });
    const bend = R * 0.8, x = on(CY + bend);
    svg.set(retina, { d: `M${x - 3} ${CY - bend}A${wide - 4} ${R - 4} 0 0 1 ${x - 3} ${CY + bend}` });

    const rise = 0.2, meet = back - 4 - off() * STEP, open = 17;
    for (const { side, fill, edge, dash, spot } of light) {
      // A point above sends its light down to the retina, and one below up.
      const y = CY - side * rise * (back - 150), shrink = back - on(y), F = [meet - shrink, CY - side * rise * (meet - 150)], wall = on(y) - 4;
      const rays = [-1, 1].map((s) => {
        const at = CY + s * (open + 2);
        // From far away the rays of one point come in side by side, from a page they spread. Glasses spread them a little more.
        const g = CY + s * open * (thing ? (glasses() ? 0.62 : 0.72) : (glasses() ? 0.8 : 1.1)) + side * rise * (FRONT - GLASS) * 0.75, start = thing ? [40, CY + side * 25] : [36, g + side * rise * (GLASS - 36)];
        const from = [LENS, CY + s * open], t = (wall - LENS) / (F[0] - LENS);
        return { path: [start, ...(glasses() ? [[GLASS, g]] : []), [FRONT, at], from], end: [wall, from[1] + (F[1] - from[1]) * t], from };
      });
      const p = (list) => list.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L'), [u, v] = rays, over = F[0] > wall + 1;
      svg.set(fill, { d: `M${p([...u.path, ...(over ? [u.end, v.end] : [F]), ...v.path.slice().reverse()])}Z${over || F[0] > wall - 1 ? '' : `M${p([F, u.end, v.end])}Z`}` });
      svg.set(edge, { d: rays.map((r) => `M${p([...r.path, r.end])}`).join('') });
      svg.set(dash, { d: over ? rays.map((r) => `M${p([r.end, F])}`).join('') : '' });
      svg.set(spot, { d: `M${p([u.end, v.end])}` });
    }
    const f = front(), b = 8 + more * 1.2, h = lensTop(), bulge = LENS - f * Math.sqrt(1 - (24 / h) ** 2), rim = Math.min(152, bulge - 5);
    // Two halves of an ellipse: the front one gets rounder than the back one.
    svg.set(lens, { d: `M${LENS} ${CY - h}A${f} ${h} 0 0 0 ${LENS} ${CY + h}A${b} ${h} 0 0 0 ${LENS} ${CY - h}Z` });
    [-1, 1].forEach((s, i) => {
      svg.set(iris[i], { d: `M146 ${CY + s * 47}L${rim} ${CY + s * 24}` });
      svg.set(muscle[i], { d: `M156 ${CY + s * 62}L182 ${CY + s * 78}L${LENS} ${CY + s * (h + 4)}Z` });
    });
    for (const e of [halo, grip]) svg.set(e, { cx: LENS - f });
    svg.show(glass, glasses());
    things.forEach((g, k) => svg.show(g, k === thing));
    for (const d of discs) d.forEach((g, k) => svg.show(g, k === thing));
    svg.set(far, {}, thing ? '25 cm' : 'far away');
    soft.setAttribute('stdDeviation', round(Math.min(7, Math.abs(off()) * 1.5)));
    for (const d of discs) d[0].root.parentNode.setAttribute('filter', sharp() ? 'none' : 'url(#eye-blur)');
  }
  // Near the right place it goes there: a finger isn't exact.
  const set = (v) => { const to = needed(); more = limit(v, 0, MOST); if (to >= 0 && Math.abs(more - to) < 0.45) more = to; };
  stage.drawn(draw);
  stage.numbers(() => `The light meets **${sharp() ? 'on' : off() > 0 ? 'in front of' : 'behind'}** the [e:retina]`);
  stage.handle({
    at: () => [LENS - front(), CY], way: 'sideways', to: (x) => set((LENS - x - 9) / 3.5),
    axes: [{ label: 'How round the lens is', min: 0, max: MOST, step: 0.5, get: () => more, set, say: (v) => (v < 0.3 ? 'flat' : v > 7.6 ? 'as round as it gets' : `${round(v / MOST * 100, 0)}% round`) }],
  });
  stage.choice({ label: 'What you look at', options: ['A tree, far away', 'A page, 25 cm'], get: () => thing, set: (i) => { thing = i; } });
  stage.choice({ label: 'The eye', options: ['Usual eye', 'Long eye', 'With glasses'], get: () => eye, set: (i) => { eye = i; } });
  const go = (t, e) => () => { thing = t; eye = e; more = needed(); stage.update(); };
  return {
    checks: { page: () => thing === 1 && eye === 0 && sharp(), tree: () => thing === 0 && eye === 0 && sharp(), glasses: () => thing === 0 && glasses() && sharp() },
    solve: { page: go(1, 0), tree: go(0, 0), glasses: go(0, 2) },
    film: {
      page: async (film) => { await film.set(0, 7); await film.set(0, 4); },
      tree: async (film) => { await film.set(1, 0); await film.set(0, 0); },
      glasses: async (film) => { await film.set(2, 1); await film.wait(1); await film.set(2, 2); },
    },
  };
});
