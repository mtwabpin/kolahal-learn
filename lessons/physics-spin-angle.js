// Atoms with spin up come to a magnet that is turned. It lets those through that answer "up" along its own direction. The band of atoms is as wide as their share. A third magnet, upside down,
// gets nothing from the first one, but something when the second stands in between at a slant.
visual('physics-spin-angle', (stage) => {
  const W = 360, H = 316, CY = 76, R = 36, AT = [58, 180, 302], WIDE = 34, BOX = [40, 196, 350, 286];
  let turn = 30, three = 0;
  // ---- The numbers ----
  const share = (d) => Math.cos(d * TAU / 720) ** 2; // of atoms that are up along one direction, how many are up along another, d degrees away
  const second = () => share(turn), third = () => second() * share(180 - turn);
  const svg = stage.svg(W, H, 'A band of atoms goes through magnets that are drawn as dials, and below it the share that gets through for each angle');
  const bands = Array.from({ length: 4 }, (_, i) => svg.add('rect', { class: 'a solid plain', style: `fill-opacity:${i ? 0.75 : 0.35}` })), lost = [0, 1].map(() => [svg.add('rect', { class: 'c solid plain', style: 'fill-opacity:.55' }), svg.add('text', { class: 'middle c' })]);
  const texts = [svg.add('text', { x: 119, class: 'middle strong a' }), svg.add('text', { class: 'middle strong a' }), svg.add('text', { class: 'end strong a' })];
  const dials = AT.map((x, i) => { const g = svg.group(); g.add('circle', { cx: x, cy: CY, r: R, class: `${i === 1 ? 'b' : 'f'}`, style: 'fill:var(--card);stroke-width:2.5' }); g.add('circle', { cx: x, cy: CY, r: R, class: `${i === 1 ? 'b' : 'f'} area plain`, style: 'fill-opacity:.15' }); return { g, arrow: g.arrow(`${i === 1 ? 'b' : 'f'} heavy`), dot: g.add('circle', { cx: x, cy: CY, r: 3, class: 'f dot' }) }; });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const X = (d) => BOX[0] + d / 180 * (BOX[2] - BOX[0]), Y = (p) => BOX[3] - p * (BOX[3] - BOX[1]);
  svg.add('path', { class: 'grid', d: `M${X(90)} ${BOX[1]}V${BOX[3]}M${BOX[0]} ${Y(0.5)}H${BOX[2]}M${BOX[0]} ${Y(1)}H${BOX[2]}` }); svg.add('path', { class: 'axis', d: `M${BOX[0]} ${BOX[1]}V${BOX[3]}H${BOX[2]}` });
  for (const d of [0, 90, 180]) svg.add('text', { x: d === 180 ? 352 : X(d), y: BOX[3] + 18, class: d === 180 ? 'end' : 'middle' }, `${d}°`);
  for (const p of [0, 0.5, 1]) svg.add('text', { x: 34, y: Y(p) + 5, class: 'end' }, p ? `${p * 100}%` : '0');
  svg.add('text', { x: X(45), y: BOX[3] + 18, class: 'middle b' }, 'turned by');
  const curve = svg.add('path', { class: 'a bold' }), point = svg.add('circle', { r: 6, class: 'a dot' });
  const tip = () => [AT[1] + Math.sin(turn * TAU / 360) * R, CY - Math.cos(turn * TAU / 360) * R];
  stage.drawn(() => {
    const p = second(), q = third(), on = (e, x, to, w) => svg.set(e, { x, y: CY - w * WIDE / 2, width: to - x, height: w * WIDE });
    on(bands[0], 0, AT[0], 1); on(bands[1], AT[0], AT[1], 1); on(bands[2], AT[1], three ? AT[2] : W, p); on(bands[3], AT[2], W, q); svg.show(bands[3], three === 1);
    [[AT[1], 1 - p, true], [AT[2], p - q, three === 1]].forEach(([x, w, seen], i) => { const [e, t] = lost[i]; svg.set(e, { x: x - w * WIDE / 2, y: CY, width: w * WIDE, height: 68 }); svg.show(e, seen && w > 0.001); svg.set(t, { x, y: CY + 86 }, `${Math.round(w * 100)}% down`); svg.show(t, seen); });
    svg.set(texts[0], { y: CY - 28 }, '100%');
    svg.set(texts[1], { x: three ? 241 : 290, y: CY - 28 }, `${Math.round(p * 100)}%`);
    svg.set(texts[2], { x: 358, y: CY - 44 }, `${Math.round(q * 100)}%`); svg.show(texts[2], three === 1);
    dials.forEach((d, i) => { const a = [0, turn, 180][i] * TAU / 360, x = AT[i], s = Math.sin(a), c = Math.cos(a), far = i === 1 ? 24 : 28; d.arrow.to(x - s * 24, CY + c * 24, x + s * far, CY - c * far, 12); svg.show(d.g, i < 2 || three === 1); });
    const [x, y] = tip();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const f = (d) => share(d) * (three ? share(180 - d) : 1);
    svg.set(curve, { d: `M${Array.from({ length: 61 }, (_, k) => `${X(k * 3).toFixed(1)} ${Y(f(k * 3)).toFixed(1)}`).join('L')}` });
    svg.set(point, { cx: X(Math.abs(turn)), cy: Y(f(Math.abs(turn))) });
  });
  const put = (d) => { const e = Math.round(d / 5) * 5; turn = e > 180 ? e - 360 : e <= -180 ? e + 360 : e; };
  stage.numbers(() => `[b:second magnet] turned by ${Math.abs(turn)}° | ${three ? `through all: **${Math.round(third() * 100)}%**` : `through: **${Math.round(second() * 100)}%**`}`);
  stage.handle({ at: tip, to: (x, y) => { if (Math.hypot(x - AT[1], y - CY) > 6) put(Math.atan2(x - AT[1], CY - y) * 360 / TAU); }, axes: [{ label: 'Direction of the second magnet, in degrees', min: -175, max: 180, step: 5, get: () => turn, set: put, say: (v) => `${say(v)} degrees` }] });
  stage.choice({ label: 'How many magnets', options: ['Two magnets', 'A third one'], get: () => three, set: (k) => { three = k; } });
  const go = (k, d) => () => { three = k; put(d); stage.update(); };
  return {
    checks: { half: () => !stage.held && !three && Math.abs(turn) === 90, none: () => !stage.held && !three && turn === 180, back: () => !stage.held && three === 1 && Math.abs(turn) === 90 },
    solve: { half: go(0, 90), none: go(0, 180), back: go(1, 90) },
  };
});
