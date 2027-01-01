// A track in a chamber with a magnetic field. A finger lays a path of its own over it, with the sign, the side and the momentum of a particle. A plate of lead takes energy, and so shows which way the particle flew.
visual('physics-particles-track', (stage) => {
  const W = 360, H = 290, CX = 214, CY = 145, CM = 20, B = 1.5, LOSS = 40, TRUE = 63, THICK = 6; // units for each cm, tesla, what the plate takes in MeV, the momentum of the track, half the plate in the picture
  let plate = false, sign = -1, below = true, p = 110; // the particle that the finger lays: its charge, from below or above, and its momentum in MeV/c
  let fitted = new Set();
  /** The radius in cm of a particle with one charge and the momentum q in MeV/c. */
  const radius = (q) => q / 10 / (0.2998 * B);
  /** What is left behind the plate: nothing, if the plate takes all. For an electron this fast, energy and momentum · c are as good as equal. */
  const behind = (q) => (plate ? Math.max(0, q - LOSS) : q);
  /** Both halves of a path through the middle: { up, down }, the radius in cm above and below, or 0 if it isn't there, and the side it bends to, −1 is left. */
  const path = (s, low, q) => { const after = behind(q); return { side: (s > 0) === low ? -1 : 1, down: radius(low ? q : after), up: radius(low ? after : q) }; };
  const truth = () => path(1, true, TRUE), mine = () => path(sign, below, p);
  /** Points along a circle from the middle, up (−1) or down (1), as far as the picture goes. */
  function bend(r, side, dir) {
    const out = [], rr = r * CM;
    for (let s = plate ? THICK : 0; s < 420 && rr; s += 6) {
      const t = s / rr;
      if (t > 3.08) break;
      const x = CX + side * rr * (1 - Math.cos(t)), y = CY + dir * rr * Math.sin(t);
      out.push([x, y]);
      if (x < 4 || x > W - 4 || y < 4 || y > H - 4) break;
    }
    return out;
  }
  const d = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  const near = (a, b) => (a && b ? Math.abs(a - b) / b < 0.12 : a === b);
  const fits = () => { const t = truth(), m = mine(); return m.side === t.side && near(m.up, t.up) && near(m.down, t.down); };
  const who = () => `${sign}${below}`;

  const svg = stage.svg(W, H, 'A cloud chamber with a bent track of small drops, and a path that is laid over it');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14, class: 'f area', style: 'fill-opacity:.1' });
  let crosses = '';
  for (let x = 30; x < W; x += 50) for (let y = 53; y < H - 20; y += 46) crosses += `M${x - 3} ${y - 3}l6 6M${x - 3} ${y + 3}l6 -6`;
  svg.add('path', { d: crosses, class: 'f', style: 'stroke-opacity:.45' });
  const lead = svg.add('rect', { x: 2, y: CY - THICK, width: W - 4, height: THICK * 2, class: 'f solid plain' });
  const drops = Array.from({ length: 90 }, () => svg.add('circle', { class: 'solid plain', style: 'fill:var(--text)' }));
  const over = [svg.add('path', { class: 'bold' }), svg.add('path', { class: 'bold' })], start = svg.arrow('bold'), end = svg.arrow('bold');
  const ball = svg.add('circle', { r: 11 }), charge = svg.add('path', { style: 'stroke:var(--card);stroke-width:2.5' });
  const note = svg.add('text', { x: 346, y: 24, class: 'end strong' }), plateText = svg.add('text', { x: 346, y: CY - 14, class: 'end' }, '6 mm of lead');

  stage.drawn(() => {
    const t = truth(), m = mine(), c = sign > 0 ? 'c' : 'a';
    svg.show(lead, plate); svg.show(plateText, plate);
    const dots = [...bend(t.down, t.side, 1), ...bend(t.up, t.side, -1).slice(plate ? 0 : 1)];
    // The drops lie a little beside the path, as real ones do; always the same ones.
    drops.forEach((e, i) => { const q = dots[i]; svg.show(e, !!q); if (q) svg.set(e, { cx: q[0] + Math.sin(i * 12.9) * 1.3, cy: q[1] + Math.sin(i * 78.2) * 1.3, r: 2 + (i * 7 % 3) * 0.35 }); });
    const halves = [bend(m.down, m.side, 1), bend(m.up, m.side, -1)];
    halves.forEach((h, i) => { svg.show(over[i], h.length > 1); svg.set(over[i], { d: d(h), class: `${c} bold`, style: 'stroke-width:4;stroke-opacity:.75' }); });
    const from = halves[below ? 0 : 1], to = halves[below ? 1 : 0];
    // The particle stands on the side it comes from, and an arrow shows its way.
    const k = Math.min(from.length - 1, 15), [x, y] = from[k], [fx, fy] = from[Math.max(0, k - 5)];
    svg.set(ball, { cx: x, cy: y, class: `${c} solid plain` });
    svg.set(charge, { d: `M${x - 5} ${y}h10${sign > 0 ? `M${x} ${y - 5}v10` : ''}` });
    start.to(x, y, fx, fy, 15);
    if (to.length > 12) end.to(...to[8], ...to[12], 15); else end.show(false);
    for (const a of [start, end]) { svg.set(a.line, { class: `${c} heavy` }); svg.set(a.head, { class: `${c} heavy solid` }); }
    svg.set(note, { class: `end strong ${fits() ? 'd' : 'f'}` }, fits() ? 'it fits' : plate && !behind(p) ? 'stopped by the lead' : 'doesn\'t fit');
  });
  stage.numbers(() => { const m = mine(); return `radius above: **${m.up ? `${m.up.toFixed(1)} cm` : 'none'}** | below: **${m.down ? `${m.down.toFixed(1)} cm` : 'none'}**`; });
  stage.again.push(() => { if (!plate && !stage.held && fits()) fitted.add(who()); });
  stage.slider({ label: 'Momentum', min: 30, max: 150, get: () => p, set: (v) => { p = v; }, say: (v) => `${v} MeV/c` });
  stage.choice({ label: 'The charge, and the way it flies', options: ['− up', '− down', '+ up', '+ down'], get: () => (sign > 0 ? 2 : 0) + (below ? 0 : 1), set: (i) => { sign = i > 1 ? 1 : -1; below = i % 2 === 0; } });
  stage.choice({ label: 'The chamber', options: ['Empty', 'With lead'], get: () => (plate ? 1 : 0), set: (i) => { plate = i === 1; } });
  const put = (s, low, q, lead = false) => { plate = lead; sign = s; below = low; p = q; if (!plate) fitted.add(who()); stage.update(); };
  return {
    checks: {
      one: () => !stage.held && !plate && fits(),
      both: () => !stage.held && !plate && fits() && new Set([...fitted, who()]).size > 1,
      lead: () => !stage.held && plate && fits(),
    },
    solve: { one: () => put(-1, false, TRUE), both: () => { put(-1, false, TRUE); put(1, true, TRUE); }, lead: () => put(1, true, TRUE, true) },
  };
});
