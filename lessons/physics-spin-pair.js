// Pairs of atoms with opposite spins fly to two magnets. Each side alone gets up and down by half. How often both get the same depends on the angle between the magnets, and more strongly than any
// plan allows that the two could have made before they parted.
visual('physics-spin-pair', (stage) => {
  const W = 360, H = 330, AT = [56, 304], CY = 58, R = 38, BOX = [40, 190, 350, 298], MANY = 15;
  let turn = [0, 50], plan = 0;
  const rad = (d) => d * TAU / 360;
  // ---- The numbers ----
  const apart = (a = turn) => { const d = Math.abs(a[0] - a[1]) % 360; return d > 180 ? 360 - d : d; };
  /** The share of pairs with the same answer on both sides: of a real pair, and of two that carry one direction with them, opposite for both, and answer by which half it lies in. */
  const same = (d, k = plan) => (k ? d / 180 : Math.sin(rad(d) / 2) ** 2);
  /** A few pairs, drawn by chance anew for each position of the magnets. */
  function pairs() {
    let seed = (turn[0] + 360) * 1009 + (turn[1] + 360) * 31 + plan * 7 + 5;
    const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    return Array.from({ length: MANY }, () => { if (plan) { const l = chance() * 360; return [Math.cos(rad(turn[0] - l)) > 0, Math.cos(rad(turn[1] - l)) <= 0]; } const a = chance() < 0.5; return [a, chance() < same(apart()) ? a : !a]; });
  }
  const svg = stage.svg(W, H, 'Two magnets drawn as dials with a source of pairs between them, the answers of some pairs, and a curve of how often both answers are the same');
  svg.add('path', { class: 'f dashed', d: `M${AT[0] + R} ${CY}H${AT[1] - R}` });
  const halves = [[-1, 'a'], [1, 'e']].map(([s, c]) => { const a = svg.arrow(`${c} bold`); a.to(180 + s * 18, CY, 180 + s * 62, CY, 10); return svg.add('circle', { cx: 180 + s * 74, cy: CY, r: 6, class: `${c} dot` }); });
  void halves;
  svg.add('circle', { cx: 180, cy: CY, r: 13, class: 'f area' }); svg.add('text', { x: 180, y: CY - 22, class: 'middle' }, 'source of pairs');
  const note = svg.add('text', { x: 180, y: CY + 34, class: 'middle' });
  const dials = AT.map((x, i) => { const c = 'ae'[i]; svg.add('circle', { cx: x, cy: CY, r: R, class: `${c} area`, style: 'fill-opacity:.15' }); return [svg.arrow(`${c} heavy`), svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]; });
  svg.add('text', { x: 4, y: 132, class: 'a' }, 'left'); svg.add('text', { x: 4, y: 158, class: 'e' }, 'right');
  const cells = Array.from({ length: MANY }, (_, k) => { const x = 54 + k * 20.5; return [svg.add('rect', { x: x - 9, y: 114, width: 18, height: 50, rx: 6, class: 'd area plain' }), svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'e bold' }), x]; });
  const X = (d) => BOX[0] + d / 180 * (BOX[2] - BOX[0]), Y = (p) => BOX[3] - p * (BOX[3] - BOX[1]);
  svg.add('path', { class: 'grid', d: `M${X(90)} ${BOX[1]}V${BOX[3]}M${X(120)} ${BOX[1]}V${BOX[3]}M40 ${Y(0.5)}H350M40 ${Y(1)}H350` }); svg.add('path', { class: 'axis', d: `M40 ${BOX[1]}V${BOX[3]}H350` });
  for (const d of [0, 90, 120, 180]) svg.add('text', { x: d === 180 ? 352 : X(d), y: BOX[3] + 18, class: d === 180 ? 'end' : 'middle' }, `${d}°`);
  for (const p of [0, 0.5, 1]) svg.add('text', { x: 34, y: Y(p) + 5, class: 'end' }, p ? `${p * 100}%` : '0');
  svg.add('text', { x: 46, y: BOX[1] + 16, class: 'd' }, 'both the same'); svg.add('text', { x: X(45), y: BOX[3] + 18, class: 'middle' }, 'apart');
  const line = (k) => `M${Array.from({ length: 37 }, (_, i) => `${X(i * 5).toFixed(1)} ${Y(same(i * 5, k)).toFixed(1)}`).join('L')}`, curves = [0, 1].map((k) => svg.add('path', { d: line(k) })), point = svg.add('circle', { r: 6, class: 'd dot' });
  const tip = (i) => [AT[i] + Math.sin(rad(turn[i])) * R, CY - Math.cos(rad(turn[i])) * R];
  stage.drawn(() => {
    dials.forEach(([a, h, g], i) => { const s = Math.sin(rad(turn[i])), c = Math.cos(rad(turn[i])), [x, y] = tip(i); a.to(AT[i] - s * 24, CY + c * 24, AT[i] + s * 26, CY - c * 26, 12); for (const e of [h, g]) svg.set(e, { cx: x, cy: y }); });
    const list = pairs(), arrow = (x, y, up) => { const k = up ? 1 : -1; return `M${x} ${y + 8 * k}V${y - 8 * k}M${x - 4.5} ${y - 3.5 * k}L${x} ${y - 8 * k}L${x + 4.5} ${y - 3.5 * k}`; };
    cells.forEach(([r, a, b, x], k) => { const [l, m] = list[k]; svg.show(r, !stage.held && l === m); for (const [e, v, y] of [[a, l, 127], [b, m, 152]]) { svg.show(e, !stage.held); svg.set(e, { d: arrow(x, y, v) }); } });
    svg.set(note, {}, `${apart()}° apart`);
    curves.forEach((e, k) => svg.set(e, { class: k === plan ? 'd heavy' : 'f dashed' }));
    svg.set(point, { cx: X(apart()), cy: Y(same(apart())) });
  });
  stage.numbers(() => `both the same: **${Math.round(same(apart()) * 100)}%** | each side alone: up 50%`);
  const put = (i, d) => { const e = Math.round(d / 5) * 5; turn[i] = e > 180 ? e - 360 : e <= -180 ? e + 360 : e; };
  for (const i of [0, 1]) stage.handle({ at: () => tip(i), to: (x, y) => { if (Math.hypot(x - AT[i], y - CY) > 6) put(i, Math.atan2(x - AT[i], CY - y) * 360 / TAU); }, axes: [{ label: `Direction of the ${i ? 'right' : 'left'} magnet, in degrees`, min: -175, max: 180, step: 5, get: () => turn[i], set: (v) => put(i, v), say: (v) => `${say(v)} degrees` }] });
  stage.choice({ label: 'What the pairs are', options: ['Entangled', 'With a plan'], get: () => plan, set: (k) => { plan = k; } });
  const go = (k, d) => () => { plan = k; put(1, turn[0] + d); stage.update(); }, is_ = (k, d) => () => !stage.held && plan === k && apart() === d;
  return { checks: { opposite: is_(0, 0), coins: is_(0, 90), more: is_(0, 120), plan: is_(1, 120) }, solve: { opposite: go(0, 0), coins: go(0, 90), more: go(0, 120), plan: go(1, 120) } };
});
