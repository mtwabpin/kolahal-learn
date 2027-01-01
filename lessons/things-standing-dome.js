// A dome of stone, seen a little from above. A finger picks one ring of its stones and sees whether they are pressed together or pulled apart.
visual('things-standing-dome', (stage) => {
  // A thin half ball of even thickness: 20 m in radius, 1 m thick, stone of 25 kN for each cubic meter. Angles are counted from the top.
  const DEG = TAU / 360, R = 20, LOAD = 25, A = 150, TILT = 20 * DEG, CX = 180, CY = 196, STEP = 8;
  let ring = 72, hole = 0, iron = 0;
  /** What the stones of the ring at angle a feel for each meter of its height, in kN: below 0 they are pressed together. Thin shell under its own weight. */
  const hoop = (a, h = hole) => { const c = Math.cos(a * DEG); return LOAD * R * ((Math.cos(h * DEG) - c) / (1 - c * c) - c); };
  /** The ring at which they are neither. */
  const calm = (h = hole) => { let a = Math.max(h + 0.01, 5), b = 90; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (hoop(m, h) < 0) a = m; else b = m; } return (a + b) / 2; };
  /** What an iron ring has to hold: everything that pulls below, added up. */
  const held = () => { const from = calm(), n = 200, s = (90 - from) / n; let sum = 0; for (let k = 0; k < n; k++) sum += hoop(from + (k + 0.5) * s) * s * DEG * R; return sum; };

  /** A point of the dome: a from the top, b around it, 0 in front. */
  const at = (a, b, r = A) => [CX + r * Math.sin(a * DEG) * Math.sin(b * DEG), CY - r * Math.cos(a * DEG) * Math.cos(TILT) + r * Math.sin(a * DEG) * Math.cos(b * DEG) * Math.sin(TILT)];
  const path = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  /** How far around a ring can be seen from the front: to where the ball turns away. */
  const seen = (a) => { const k = -Math.cos(a * DEG) * Math.sin(TILT) / (Math.sin(a * DEG) * Math.cos(TILT) || 1e-9); return k <= -1 ? 180 : Math.acos(Math.min(1, k)) / DEG; };
  const row = (a, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => at(a, from + (to - from) * i / n));
  const around = (a) => { const s = seen(a); return row(a, -s, s, 36); };

  const svg = stage.svg(360, 300, 'A dome of stone on a round wall, seen a little from above, with one ring of its stones picked out');
  const wall = svg.add('path', { class: 'f area' });
  const skin = svg.add('path', { class: 'f area' }), joints = svg.add('path', { style: 'stroke:var(--muted);stroke-width:1;stroke-opacity:.65' });
  const cracks = svg.add('path', { class: 'c', style: 'fill:var(--card)' });
  const inside = svg.add('path', { class: 'b area' }), rim = svg.add('path', { class: 'b bold' });
  const band = svg.add('path', { class: 'e area' }), stones = Array.from({ length: 3 }, () => svg.add('path', { class: 'e solid', style: 'stroke:var(--card);stroke-width:2' }));
  const chain = [svg.add('path', { class: 'd', style: 'stroke-width:8' }), svg.add('path', { style: 'stroke:var(--card);stroke-width:2;stroke-dasharray:1 7' })];
  const arrows = [0, 1].map(() => svg.arrow('heavy')), small = [0, 1].map(() => svg.arrow('a bold'));
  const says = svg.add('text', { x: 12, y: 22, class: 'strong' }), grips = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const open = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];

  function draw() {
    const from = calm(), v = hoop(ring), foot = row(90, -90, 90, 36), low = foot.map(([x, y]) => [x, y + 34]);
    svg.set(wall, { d: `${path(foot)}${path(low.reverse()).replace('M', 'L')}Z` });
    // The outline: the front edge at the foot, and the half circle of the ball behind it.
    const arc = Array.from({ length: 41 }, (_, i) => { const t = Math.PI * i / 40; return [CX + A * Math.cos(t), CY - A * Math.sin(t)]; });
    svg.set(skin, { d: `${path(row(90, -90, 90, 36))}${path(arc).replace('M', 'L')}Z` });
    let d = '';
    for (let a = 90 - STEP; a > Math.max(hole + 2, 4); a -= STEP) d += path(around(a));
    for (let b = -90; b <= 90; b += 15) {
      const list = [];
      for (let a = Math.max(hole, 6); a <= 90; a += 3) if (Math.abs(b) <= seen(a)) list.push(at(a, b));
      if (list.length > 1) d += path(list);
    }
    svg.set(joints, { d });
    // Without a ring of iron the lower part opens along upright cracks, widest at the foot.
    let open2 = '';
    if (!iron) for (const b of [-67, -38, -12, 12, 38, 67]) {
      const ups = Array.from({ length: 9 }, (_, i) => from + 2 + (90 - from - 2) * i / 8), wide = (a) => 2.6 * (a - from) / (90 - from), jag = (i) => (i % 2 ? 0.7 : -0.7);
      open2 += `${path([...ups.map((a, i) => at(a, b - wide(a) + jag(i))), ...ups.map((a, i) => at(a, b + wide(a) + jag(i))).reverse()])}Z`;
    }
    svg.set(cracks, { d: open2 });
    const hoopPath = hole >= 1 ? `${path(row(hole, -180, 180, 36))}Z` : '';
    svg.set(inside, { d: hoopPath });
    svg.set(rim, { d: hoopPath });
    // The ring that is looked at, and three of its stones in front.
    const t = 3.6, s = Math.min(seen(ring - t), seen(ring + t));
    svg.set(band, { d: `${path(row(ring - t, -s, s, 36))}${path(row(ring + t, -s, s, 36).reverse()).replace('M', 'L')}Z` });
    const pulled = v > 12, pressed = v < -12, gap = pulled && !iron ? 1.2 + v / 260 : 0.2, turn = 11 / Math.sin(ring * DEG);
    stones.forEach((e, i) => {
      const b = (i - 1) * (turn + gap * 2), half = turn / 2;
      svg.set(e, { d: `${path([...row(ring - t, b - half, b + half, 4), ...row(ring + t, b - half, b + half, 4).reverse()])}Z` });
    });
    const size = Math.abs(v) / 470 * 52 + 12, y = at(ring, 26)[1] + 1;
    arrows.forEach((a, i) => {
      const k = i ? 1 : -1, x = CX + k * (42 + gap * 3);
      a.show(pulled || pressed);
      for (const e of [a.line, a.head]) e.setAttribute('class', `${pulled ? 'c' : 'a'} heavy${e === a.head ? ' solid' : ''}`);
      if (pulled) a.to(x, y, x + k * size, y, 13); else if (pressed) a.to(x + k * size, y, x, y, 13);
    });
    small.forEach((a, i) => {
      const k = i ? 1 : -1, [x, y2] = at(hole, k * 52);
      a.show(hole >= 14);
      if (hole >= 14) { const [u, w] = at(hole, k * 20); a.to(x + k * 3, y2 + 8, u + k * 2, w + 8, 9); }
    });
    for (const e of chain) { svg.show(e, !!iron); svg.set(e, { d: path(row(87, -89, 89, 36)) }); }
    svg.set(says, { class: `strong ${pulled ? (iron ? 'd' : 'c') : pressed ? 'a' : ''}` }, pulled ? (iron ? 'the iron holds' : 'pulled apart') : pressed ? 'pressed together' : 'neither');
    const [gx, gy] = at(ring, 0), [hx, hy] = at(hole, 90);
    for (const e of grips) svg.set(e, { cx: gx, cy: gy });
    for (const e of open) svg.set(e, { cx: hx, cy: hy });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const v = hoop(ring), t = Math.abs(v) < 12 ? 'neither pressed nor pulled' : `${v > 0 ? '[c:pulled apart]' : '[a:pressed together]'}, ${say(snap(Math.abs(v), 10), 0)} kN for each meter`;
    return `Ring at ${say(ring, 0)}° from the top: ${t}${iron ? ` | [d:Iron ring] holds ≈ ${say(snap(held(), 100), 0)} kN` : ''}`;
  });
  const pick = (v) => { ring = limit(Math.round(v), 40, 86); }, widen = (v) => { hole = limit(Math.round(v), 0, 32); };
  stage.handle({
    at: () => at(ring, 0), way: 'upright',
    to: (x, y) => { let a = 30, b = 90; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (at(m, 0)[1] < y) a = m; else b = m; } pick(a); },
    axes: [{ label: 'Ring of stones, counted from the top', min: 40, max: 86, step: 1, get: () => ring, set: pick, say: (v) => `${say(v)} degrees` }],
  });
  stage.handle({
    at: () => at(hole, 90), way: 'sideways', to: (x) => widen(Math.asin(limit((x - CX) / A, 0, 0.99)) / DEG),
    axes: [{ label: 'Hole in the top', min: 0, max: 32, step: 1, get: () => hole, set: widen, say: (v) => `${say(v)} degrees` }],
  });
  stage.choice({ label: 'Ring of iron around the foot', options: ['No iron', 'Ring of iron'], get: () => iron, set: (v) => { iron = v; } });
  const put = (r, h, i) => () => { ring = r; hole = h; iron = i; stage.update(); };
  return {
    checks: { neither: () => Math.abs(hoop(ring)) < 12, iron: () => iron === 1 && hoop(ring) > 150, hole: () => hole >= 24 },
    solve: { neither: put(52, 0, 0), iron: put(80, 0, 1), hole: put(80, 28, 1) },
  };
});
