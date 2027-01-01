// A beam of atoms flies through a magnet whose field is stronger at the top. Little magnets that point anywhere would land in a smear. Silver atoms land in two spots, and one of the two beams,
// sent through a second magnet, isn't split again.
visual('physics-spin-magnet', (stage) => {
  const W = 360, H = 292, CY = 142, M1 = [72, 126], BLOCK = 164, M2 = [202, 256], SCREEN = 326, MOST = 300, AT = [CY - 22, CY + 22, CY + 104];
  let kind = 0, block = 2, shots = [], shown = 0;
  let seed = 50;
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // ---- The numbers: an atom has the part s of the full push, from −1 to 1. Each magnet bends its way by the same amount again ----
  const S1 = 0.34, SPREAD = 0.05;
  /** How far over the middle the atom is at [x]. Inside a magnet its way is a parabola. */
  const over = (s, x) => { let y = 0, slope = 0, at = M1[0]; for (const [a, b] of [M1, M2]) { if (x <= a) break; y += slope * (a - at); const d = Math.min(x, b) - a, g = s * S1 / (b - a); y += slope * d + g * d * d / 2; slope += g * d; at = a + d; if (x <= b) return y; } return y + slope * (x - at); };
  const stopped = (s) => block < 2 && Math.abs(CY - over(s, BLOCK) - AT[block]) < 15;
  const clear = () => { shots = []; shown = 0; };
  function send() {
    if (shots.length >= MOST) clear();
    for (let k = 0; k < 50; k++) { const s = kind ? (chance() < 0.5 ? -1 : 1) * (1 + SPREAD * (chance() + chance() - 1) * 1.6) : chance() * 2 - 1; shots.push({ s, gone: stopped(s), side: chance() }); }
    if (stage.calm) shown = shots.length; else fly.go();
  }
  const svg = stage.svg(W, H, 'From the left: an oven, a magnet, a block that can be moved, a second magnet and a screen where atoms land');
  const ways = Array.from({ length: 9 }, () => svg.add('path', { class: 'a', style: 'stroke-opacity:.45;stroke-width:3' }));
  svg.add('rect', { x: 6, y: CY - 22, width: 36, height: 44, rx: 8, class: 'f area' }); svg.add('path', { d: `M42 ${CY}H52`, class: 'f heavy' });
  svg.add('text', { x: 24, y: CY + 42, class: 'middle' }, 'oven');
  const poles = ([a, b], gap, words) => { const m = (a + b) / 2;
    svg.add('path', { class: 'c area', d: `M${a} ${CY - gap - 40}H${b}V${CY - gap - 12}L${m} ${CY - gap}L${a} ${CY - gap - 12}Z` }); svg.add('text', { x: m, y: CY - gap - 21, class: 'middle strong c' }, 'N');
    svg.add('path', { class: 'e area', d: `M${a} ${CY + gap + 32}H${b}V${CY + gap}L${m} ${CY + gap + 6}L${a} ${CY + gap}Z` }); svg.add('text', { x: m, y: CY + gap + 26, class: 'middle strong e' }, 'S');
    svg.add('text', { x: m, y: CY - gap - 48, class: 'middle' }, words); };
  poles(M1, 22, 'magnet'); poles(M2, 66, 'the same again');
  svg.add('path', { d: `M${SCREEN} 20V${H - 28}`, class: 'f heavy', style: 'stroke-opacity:.6' }); svg.add('text', { x: SCREEN + 30, y: H - 8, class: 'end' }, 'screen');
  const spots = Array.from({ length: MOST }, () => svg.add('circle', { r: 2, class: 'a solid plain', style: 'display:none' })), flying = Array.from({ length: 12 }, () => svg.add('circle', { r: 3, class: 'a dot', style: 'stroke-width:1' }));
  svg.add('path', { d: `M${BLOCK} ${CY - 44}V${AT[2]}`, class: 'grid' });
  const wall = svg.add('rect', { x: BLOCK - 5, width: 10, height: 30, rx: 3, class: 'b solid plain' }), halo = svg.add('circle', { r: 17, class: 'b halo' }), name = svg.add('text', { x: BLOCK, y: AT[2] + 34, class: 'middle b' }, 'block');
  void name;
  const line = (s) => { const to = stopped(s) ? BLOCK - 5 : SCREEN; return `M52 ${CY}H${M1[0]}${Array.from({ length: 40 }, (_, k) => { const x = M1[0] + (to - M1[0]) * (k + 1) / 40; return `L${x.toFixed(1)} ${(CY - over(s, x)).toFixed(1)}`; }).join('')}`; };
  let clock = 0;
  stage.drawn(() => {
    ways.forEach((e, k) => { const s = kind ? [-1, 1][k] : k / 4 - 1; svg.show(e, shots.length > 0 && s !== undefined); if (s !== undefined) svg.set(e, { d: line(s), style: `stroke-opacity:${kind ? 0.5 : 0.28};stroke-width:3` }); });
    spots.forEach((e, k) => { const q = shots[k], on = k < shown && !q.gone; svg.show(e, on); if (on) svg.set(e, { cx: SCREEN + 5 + q.side * 20, cy: CY - over(q.s, SCREEN) }); });
    flying.forEach((e, k) => { const q = shots[Math.floor(shown) + k * 3], x = 52 + ((clock * 260 + k * 29) % (SCREEN - 52)), on = Boolean(q) && fly.on && !(q.gone && x > BLOCK - 6); svg.show(e, on); if (on) svg.set(e, { cx: x, cy: CY - over(q.s, x) }); });
    svg.set(wall, { y: AT[block] - 15 }); svg.set(halo, { cx: BLOCK, cy: AT[block] });
  });
  const fly = stage.motion((s) => { clock += s; shown = Math.min(shots.length, shown + s * 40); if (shown >= shots.length) { fly.rest(); stage.update(); } else stage.draw(); }, { go: false });
  stage.numbers(() => { if (!shots.length) return 'nothing sent yet'; const on = shots.filter((q) => !q.gone), up = on.filter((q) => q.s > 0).length; return `${shots.length} atoms: **${up}** landed above the middle, **${on.length - up}** below${on.length < shots.length ? `, ${shots.length - on.length} stopped` : ''}`; });
  const put = (k) => { if (k !== block) { block = k; clear(); } }, choose = (k) => { if (k !== kind) { kind = k; clear(); } };
  stage.handle({ at: () => [BLOCK, AT[block]], way: 'upright', to: (x, y) => put(AT.reduce((b, v, i) => (Math.abs(v - y) < Math.abs(AT[b] - y) ? i : b), 0)), axes: [{ label: 'Block: in the upper beam, in the lower beam, or out of the way', min: 0, max: 2, step: 1, get: () => block, set: (v) => put(Math.round(v)), say: (v) => ['in the upper beam', 'in the lower beam', 'out of the way'][v] }] });
  stage.choice({ label: 'What is sent', options: ['Little magnets', 'Silver atoms'], get: () => kind, set: choose });
  stage.buttons([['Send 50', send]]);
  const landed = () => shots.length > 0 && shown >= shots.length;
  const go = (k, b) => () => { choose(k); put(b); send(); shown = shots.length; stage.update(); };
  return {
    checks: { smear: () => kind === 0 && landed() && block === 2, two: () => kind === 1 && landed() && block === 2, again: () => kind === 1 && landed() && block < 2 },
    solve: { smear: go(0, 2), two: go(1, 2), again: go(1, 1) },
  };
});
