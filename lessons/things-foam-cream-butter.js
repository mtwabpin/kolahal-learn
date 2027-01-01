// Cream under a whisk with a crank. A circle shows its grains of fat, much enlarged: they gather around bubbles of air, join to a net, and later to lumps.
// Where the grains go is drawn by a plan, in the order that is seen in real cream. How many turns it takes was chosen.
visual('things-foam-cream-butter', (stage) => {
  const GEAR = 60, WHIPPED = 150, OVER = 215, BUTTER = 290, MOST = 300; // turns of the whisk for one of the crank, and when things happen
  let turns = 0, warm = 0, angle = -Math.PI / 2;
  const part = (a, b) => { const p = limit((turns - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const air = () => (warm ? part(0, 90) * 0.25 : part(0, WHIPPED)) * (1 - part(OVER, BUTTER)), lumps = () => (warm ? 0 : part(OVER, BUTTER)), net = () => (warm ? 0 : part(40, WHIPPED));
  const volume = () => 1 + air();

  const W = 360, H = 306, svg = stage.svg(W, H, 'A bowl of cream with a whisk that a crank turns, and a circle that shows the grains of fat in it');
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 5) * 43758.5453) % 1;
  // The bowl.
  const BX = 88, FOOT = 284, cream = svg.add('path', { class: 'b area plain' }), surface = svg.add('path', { class: 'b bold' }), milk = svg.add('path', { class: 'a area plain' });
  const grains = Array.from({ length: 9 }, () => svg.add('circle', { class: 'b solid plain' }));
  const wires = svg.add('path', { class: 'f bold' }); svg.add('path', { d: `M${BX} 118V204`, class: 'f heavy' });
  svg.add('path', { d: `M20 196Q22 ${FOOT} 64 ${FOOT}H112Q154 ${FOOT} 156 196`, class: 'f heavy' });
  // The crank.
  const KX = BX, KY = 70, KR = 42;
  svg.add('circle', { cx: KX, cy: KY, r: KR, class: 'd dashed' }); const arm = svg.add('path', { class: 'f heavy' }); svg.add('circle', { cx: KX, cy: KY, r: 8, class: 'f solid' }); svg.add('path', { d: `M${KX} ${KY + 8}V118`, class: 'f heavy' });
  const halo = svg.add('circle', { r: 16, class: 'd halo' }), grip = svg.add('circle', { r: 10, class: 'd grip' });
  // The circle with what is in the cream.
  const CX = 254, CY = 140, R = 94, id = `cream${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id }).append(svg.add('circle', { cx: CX, cy: CY, r: R - 2 }));
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'a area bold', style: 'fill-opacity:.16' });
  const lens = svg.group({ 'clip-path': `url(#${id})` }), ties = lens.add('path', { class: 'b heavy' });
  const HOLES = [[-44, -42, 25], [18, -52, 22], [58, -8, 24], [4, 2, 23], [-54, 20, 23], [-14, 54, 24], [40, 48, 23]].map(([x, y, r]) => ({ x: CX + x, y: CY + y, r, e: lens.add('circle', { style: 'fill:var(--card);stroke:var(--muted)' }) }));
  const LUMPS = [[-38, -30, 26], [34, 24, 30], [30, -50, 17], [-34, 46, 19]].map(([x, y, r]) => ({ x: CX + x, y: CY + y, r, e: lens.add('path', { class: 'b area plain' }) }));
  const PER = 15, fat = [];
  const free = []; for (let i = 0; free.length < HOLES.length * PER && i < 9000; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 5000)) * (R - 5), p = [CX + r * Math.cos(a), CY + r * Math.sin(a)]; if (free.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 11)) free.push(p); }
  while (free.length < HOLES.length * PER) { const i = free.length; free.push([CX + (hash(i) - 0.5) * 120, CY + (hash(i + 7) - 0.5) * 120]); }
  // Each grain goes to the nearest place that is still free at a bubble, and later to the nearest lump.
  const rest = [...free];
  HOLES.forEach((h) => { for (let k = 0; k < PER; k++) { const a = k / PER * TAU, at = [h.x + (h.r + 3.5) * Math.cos(a), h.y + (h.r + 3.5) * Math.sin(a)]; let best = 0; rest.forEach((q, i) => { if (Math.hypot(q[0] - at[0], q[1] - at[1]) < Math.hypot(rest[best][0] - at[0], rest[best][1] - at[1])) best = i; }); fat.push({ free: rest.splice(best, 1)[0], at, e: lens.add('circle', { class: 'b solid', style: 'stroke:var(--card);stroke-width:1' }) }); } });
  const weight = LUMPS.reduce((s, l) => s + l.r ** 2, 0); let left = [...fat];
  LUMPS.forEach((l, j) => { const n = j === LUMPS.length - 1 ? left.length : Math.round(fat.length * l.r ** 2 / weight); left.sort((p, q) => Math.hypot(p.at[0] - l.x, p.at[1] - l.y) - Math.hypot(q.at[0] - l.x, q.at[1] - l.y)); left.splice(0, n).forEach((g, i) => { const r = l.r * Math.sqrt((i + 0.5) / n), a = i * 2.39996; g.lump = [l.x + r * Math.cos(a), l.y + r * Math.sin(a)]; }); });
  const word = svg.add('text', { x: CX, y: 258, class: 'middle strong' }), key = svg.add('text', { x: CX, y: 278, class: 'middle' }, 'fat, water and air, enlarged');
  const state = () => (warm ? (turns < 60 ? 'liquid' : 'stays runny') : turns < 70 ? 'liquid' : turns < WHIPPED - 15 ? 'thicker' : turns <= OVER ? 'whipped cream' : turns < BUTTER - 5 ? 'grainy' : 'butter, buttermilk');

  function draw() {
    const a = air(), n = net(), l = lumps(), stir = turns * 0.9;
    const top = 258 - 30 * volume() - 3, half = (y) => 64 - Math.max(0, y - 240) * 0.45, hw = 62 - (top - 196) * 0.06;
    const shape = `M${BX - hw} ${round(top)}Q${BX - 62} ${FOOT - 3} ${BX - 24} ${FOOT - 3}H${BX + 24}Q${BX + 62} ${FOOT - 3} ${BX + hw} ${round(top)}`;
    svg.set(cream, { d: `${shape}Z`, style: `fill-opacity:${round(0.45 * (1 - l), 2)}` });
    svg.set(milk, { d: `${shape}Z`, style: `fill-opacity:${round(0.35 * l, 2)}` });
    const wave = 7 * n * (1 - l); svg.set(surface, { d: `M${round(BX - hw)} ${round(top)}${Array.from({ length: 6 }, (_, i) => `q${round(hw / 6)} ${round(i % 2 ? wave : -wave * 1.6)} ${round(hw / 3)} 0`).join('')}` });
    grains.forEach((e, i) => { svg.show(e, l > 0.05); svg.set(e, { cx: BX - 40 + (i % 5) * 20 + (i > 4 ? 10 : 0), cy: 244 + (i > 4 ? 17 : 0) + hash(i) * 5, r: l * (8 + hash(i + 3) * 4) }); });
    const w = Math.abs(Math.cos(stir)) * 20 + 4; svg.set(wires, { d: `M${BX} 204C${BX + w} 212 ${BX + w} 268 ${BX} 274C${BX - w} 268 ${BX - w} 212 ${BX} 204M${BX} 204C${BX + w / 2} 212 ${BX + w / 2} 268 ${BX} 274C${BX - w / 2} 268 ${BX - w / 2} 212 ${BX} 204` });
    const gx = KX + KR * Math.cos(angle), gy = KY + KR * Math.sin(angle);
    svg.set(arm, { d: `M${KX} ${KY}L${round(gx, 1)} ${round(gy, 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
    HOLES.forEach((h, i) => { const on = warm ? (i < 3 ? part(20 + i * 15, 90) * 0.7 : 0) : part(i * 12, i * 12 + 70) * (1 - part(OVER + i * 6, OVER + i * 6 + 40)); svg.show(h.e, on > 0.05); svg.set(h.e, { cx: h.x, cy: h.y, r: h.r * on }); });
    const now = fat.map((g, i) => {
      const j = Math.floor(i / PER), swing = (1 - n) * 5, k = warm ? 0 : part(j * 12 + 15, j * 12 + 70);
      let x = g.free[0] + swing * Math.cos(stir * 0.13 + i) * (turns ? 1 : 0), y = g.free[1] + swing * Math.sin(stir * 0.13 + i) * (turns ? 1 : 0);
      x += (g.at[0] - x) * k + (g.lump[0] - g.at[0]) * l * k; y += (g.at[1] - y) * k + (g.lump[1] - g.at[1]) * l * k;
      // In the warmth the grains are liquid drops: pairs of them run together and grow.
      const melt = warm ? part(40 + (i % 7) * 20, 120 + (i % 7) * 20) : 0, big = i % 3 === 0;
      if (melt && !big) { const m = fat[i - i % 3]; x += (m.free[0] - x) * melt; y += (m.free[1] - y) * melt; }
      svg.show(g.e, !(melt > 0.98 && !big));
      svg.set(g.e, { cx: x, cy: y, r: 4.4 + (big ? melt * 2 : 0) + l * 1.4 });
      return [x, y, k];
    });
    // Grains that touch have joined.
    let d = ''; if (!warm && n > 0.1) for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) if (now[i][2] > 0.9 && now[j][2] > 0.9 && (i * 7 + j * 3) % 10 < n * 11 && Math.hypot(now[i][0] - now[j][0], now[i][1] - now[j][1]) < 13.5) d += `M${round(now[i][0], 1)} ${round(now[i][1], 1)}L${round(now[j][0], 1)} ${round(now[j][1], 1)}`;
    svg.set(ties, { d });
    LUMPS.forEach((m) => svg.set(m.e, { d: `M${m.x - m.r - 5} ${m.y}a${m.r + 5} ${m.r + 5} 0 1 0 ${2 * m.r + 10} 0a${m.r + 5} ${m.r + 5} 0 1 0 ${-2 * m.r - 10} 0Z`, style: `fill-opacity:${round(part(OVER + 50, BUTTER) * (warm ? 0 : 0.75), 2)}` }));
    svg.set(word, {}, state());
  }
  const turn = (by) => { angle += by; turns = Math.min(MOST, turns + Math.abs(by) / TAU * GEAR); };
  function pull(x, y) { const to = Math.atan2(y - KY, x - KX); let by = to - angle; by -= TAU * Math.round(by / TAU); if (Math.hypot(x - KX, y - KY) > 8) turn(limit(by, -1.2, 1.2)); }
  const fresh = () => { turns = 0; angle = -Math.PI / 2; };
  stage.drawn(draw);
  stage.numbers(() => `The whisk has turned **${Math.round(turns)}** times | Volume: **${say(volume(), 1)} times** the cream`);
  stage.handle({ at: () => [KX + KR * Math.cos(angle), KY + KR * Math.sin(angle)], to: pull, axes: [{ label: 'Turn the crank', min: 0, max: MOST, step: 5, get: () => turns, set: (v) => turn(Math.max(0, v - turns) / GEAR * TAU), say: () => `${Math.round(turns)} turns, ${state()}` }] });
  stage.choice({ label: 'How warm the cream is', options: ['Cold, 5 °C', 'Warm, 30 °C'], get: () => warm, set: (v) => { if (v !== warm) { warm = v; fresh(); } } });
  stage.buttons([['Fresh cream', fresh]]);
  const to = (v) => { turn((v - turns) / GEAR * TAU); stage.update(); }, round0 = async (f, v) => { while (turns < v - 1) { const from = turns; await f.set(0, Math.min(v, turns + 30)); if (turns <= from) break; } };
  return {
    checks: { whip: () => !stage.held && !warm && turns >= WHIPPED - 15 && turns <= OVER, butter: () => !stage.held && !warm && turns >= BUTTER - 5, warm: () => !stage.held && warm === 1 && turns >= WHIPPED },
    solve: { whip() { if (warm || turns > OVER) { warm = 0; fresh(); } to(170); }, butter() { if (warm) { warm = 0; fresh(); } to(MOST); }, warm() { if (!warm) { warm = 1; fresh(); } to(190); } },
    film: { whip: (f) => round0(f, 170), butter: (f) => round0(f, MOST), warm: async (f) => { await f.press('Warm, 30 °C', 0.3); await round0(f, 180); } },
  };
});
