// A cup of clay in a kiln, and the clay much enlarged. What the hottest moment did stays. How much water the fired clay takes up is a curve through usual values for
// earthenware (5 to 8%) and stoneware (below 1%); the borders are those of a clay chosen for this drawing.
visual('things-clay-fire', (stage) => {
  const W = 360, H = 290, TOP = 28, LOW = 264, MOST = 1400, CLAY = 600, TIGHT = 1200, SAG = 1330, SX = 44;
  let heat = 20, peak = 20, wet = false;
  const Y = (t) => LOW - t / MOST * (LOW - TOP);
  const along = (list, t) => { let i = 1; while (i < list.length - 1 && t > list[i][0]) i++; const [[a, p], [b, q]] = [list[i - 1], list[i]]; return p + (q - p) * limit((t - a) / (b - a), 0, 1); };
  const takes = (t = peak) => along([[600, 15], [950, 11], [1050, 8], [1130, 5], [1200, 1], [1300, 0.5]], t); // percent of its weight
  const shrink = (t = peak) => along([[20, 1], [110, 0.97], [900, 0.96], [1200, 0.9], [1330, 0.88]], t);
  const state = () => (peak >= SAG ? 'sag' : !wet ? 'fire' : peak < CLAY ? 'mud' : peak < TIGHT ? 'leak' : 'tight');
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const svg = stage.svg(W, H, 'A thermometer, clay much enlarged, and a cup');
  // The thermometer, with the finger's point on it.
  svg.add('rect', { x: SX - 6, y: TOP - 6, width: 12, height: LOW - TOP + 12, rx: 6, class: 'f area plain' });
  for (let t = 200; t <= 1400; t += 200) svg.add('path', { d: `M${SX - 12} ${Y(t)}h6`, class: 'f' });
  for (const t of [200, 600, 1000, 1400]) svg.add('text', { x: SX - 15, y: Y(t) + 4, class: 'end', style: 'font-size:11.5px' }, t);
  const column = svg.add('path', { class: 'c', style: 'stroke-width:8;stroke-linecap:round' }), most = svg.add('path', { class: 'c bold' });
  const halo = svg.add('circle', { r: 15, class: 'c halo' }), grip = svg.add('circle', { r: 9, class: 'c grip' });
  // The clay, enlarged: flat grains with pores between them.
  const BX = 84, BY = 24, BW = 266, BH = 104;
  const glow = svg.add('rect', { x: BX, y: BY, width: BW, height: BH, rx: 12, class: 'c area plain' });
  const clip = `clay${Math.round(performance.now() * 1000)}`, cp = svg.add('clipPath', { id: clip });
  cp.append(svg.add('rect', { x: BX, y: BY, width: BW, height: BH, rx: 12 }));
  const inside = svg.group({ 'clip-path': `url(#${clip})` }), water = inside.add('rect', { x: BX, y: BY, width: BW, height: BH, class: 'a solid plain', style: 'fill-opacity:.55' }), glass = inside.add('rect', { rx: 9, class: 'b solid plain' });
  const plates = Array.from({ length: 50 }, (_, i) => ({ x: BX + 14 + (i % 10) * 27 + (hash(i) - 0.5) * 9, y: BY + 11 + Math.floor(i / 10) * 21 + (hash(i + 60) - 0.5) * 6, a: (hash(i + 20) - 0.5) * 1.5, e: inside.add('path', { class: 'c solid' }) }));
  const note = svg.add('text', { x: BX + BW / 2, y: 146, class: 'middle' });
  // The cup, or what is left of it.
  const CUP = 217, FLOOR = 262;
  svg.add('path', { d: `M${BX} ${FLOOR + 1}H${BX + BW}`, class: 'f bold' });
  const fill = svg.add('path', { class: 'a solid plain', style: 'fill-opacity:.6' }), cup = svg.add('path', { class: 'c solid plain' }), pool = svg.add('path', { class: 'a solid plain', style: 'fill-opacity:.6' }), drops = svg.add('path', { class: 'a solid plain' });
  const word = svg.add('text', { x: 180 + 37, y: 283, class: 'middle strong' });
  function draw() {
    const s = state(), k = shrink(), join = limit((peak - 850) / 350, 0, 1), melt = limit((peak - 1050) / 180, 0, 1);
    svg.set(column, { d: `M${SX} ${LOW}V${Y(heat)}` });
    svg.show(most, peak > heat + 15);
    svg.set(most, { d: `M${SX - 9} ${Y(peak)}h18` });
    for (const e of [halo, grip]) svg.set(e, { cx: SX, cy: Y(heat) });
    svg.set(glow, { style: `fill-opacity:${round(0.05 + 0.3 * heat / MOST, 2)}` });
    // Grains come closer, grow together at their edges, and melted glass fills the pores.
    const mid = [BX + BW / 2, BY + BH / 2], apart = s === 'mud' ? 1.16 : 1, zoom = 0.86 + 0.14 * (k - 0.88) / 0.12;
    plates.forEach((p, i) => {
      const x = mid[0] + (p.x - mid[0]) * (0.86 + 0.14 * (k - 0.88) / 0.12) * apart + (s === 'mud' ? (hash(i + 7) - 0.5) * 14 : 0), y = mid[1] + (p.y - mid[1]) * (0.86 + 0.14 * (k - 0.88) / 0.12) * apart + (s === 'mud' ? (hash(i + 8) - 0.5) * 12 : 0);
      const l = 10.5, h = 2.6 + 2.2 * join, a = p.a * (s === 'mud' ? 1.6 : 1), c = Math.cos(a), n = Math.sin(a);
      const q = [[-l, -h], [l, -h], [l, h], [-l, h]].map(([u, v]) => `${round(x + u * c - v * n, 1)} ${round(y + u * n + v * c, 1)}`).join('L');
      svg.set(p.e, { d: `M${q}Z`, style: `stroke-linejoin:round;stroke-width:${round(1 + 2.4 * join, 1)};fill-opacity:.85;stroke-opacity:.85` });
    });
    svg.show(glass, melt > 0);
    svg.set(glass, { x: mid[0] - BW / 2 * zoom, y: mid[1] - BH / 2 * zoom, width: BW * zoom, height: BH * zoom, style: `fill-opacity:${round(melt * 0.8, 2)}` });
    svg.show(water, wet && (s === 'mud' || s === 'leak'));
    svg.set(note, {}, s === 'mud' ? 'much enlarged: water pushes between the grains' : s === 'leak' ? 'much enlarged: water creeps through pores' : s === 'sag' ? 'much enlarged: too much has melted' : peak < 110 ? 'the clay, much enlarged: flat grains' : peak < CLAY ? 'the grains only lie on each other' : peak < 900 ? 'the grains are no longer clay' : peak < 1080 ? 'the grains grow together' : peak < TIGHT ? 'glass begins to fill the pores' : 'glass has filled most pores');
    const w = 46 * k, h = 84 * k, t = 9 * k, y = FLOOR - h, lit = `fill:color-mix(in srgb, var(--warn) ${Math.round(limit((heat - 500) / 900, 0, 1) * 80)}%, var(--bad))`;
    for (const e of [fill, pool, drops]) svg.show(e, wet);
    if (s === 'mud') {
      svg.set(cup, { d: `M${CUP - 92} ${FLOOR}C${CUP - 70} ${FLOOR - 20} ${CUP - 40} ${FLOOR - 16} ${CUP - 26} ${FLOOR - 30}C${CUP - 8} ${FLOOR - 42} ${CUP + 22} ${FLOOR - 36} ${CUP + 36} ${FLOOR - 20}C${CUP + 54} ${FLOOR - 12} ${CUP + 76} ${FLOOR - 14} ${CUP + 92} ${FLOOR}Z`, style: '' });
      svg.set(pool, { d: `M${CUP - 116} ${FLOOR}q12 -9 30 -9h172q18 0 30 9Z` });
      svg.show(fill, false); svg.show(drops, false);
    } else if (s === 'sag') {
      svg.set(cup, { d: `M${CUP - 62} ${FLOOR}C${CUP - 74} ${FLOOR - 30} ${CUP - 66} ${FLOOR - 44} ${CUP - 50} ${FLOOR - 40}C${CUP - 40} ${FLOOR - 34} ${CUP - 36} ${FLOOR - 14} ${CUP - 10} ${FLOOR - 13}C${CUP + 20} ${FLOOR - 12} ${CUP + 24} ${FLOOR - 30} ${CUP + 42} ${FLOOR - 30}C${CUP + 62} ${FLOOR - 28} ${CUP + 70} ${FLOOR - 10} ${CUP + 64} ${FLOOR}Z`, style: lit });
      for (const e of [fill, pool, drops]) svg.show(e, false);
    } else {
      svg.set(cup, { d: `M${CUP - w} ${y}L${CUP - w * 0.78} ${FLOOR}H${CUP + w * 0.78}L${CUP + w} ${y}H${CUP + w - t}L${CUP + w * 0.78 - t} ${FLOOR - t}H${CUP - w * 0.78 + t}L${CUP - w + t} ${y}Z`, style: lit });
      const gone = s === 'leak' ? 0.3 : 0.12, x = (u) => w - t - (w * 0.22) * u;
      svg.set(fill, { d: `M${CUP - x(gone)} ${y + (h - t) * gone}H${CUP + x(gone)}L${CUP + x(1)} ${FLOOR - t}H${CUP - x(1)}Z` });
      svg.show(pool, s === 'leak'); svg.show(drops, s === 'leak');
      svg.set(pool, { d: `M${CUP - 74} ${FLOOR}q6 -5 16 -5h116q10 0 16 5Z` });
      svg.set(drops, { d: [[-1, 0.42], [-1, 0.75], [1, 0.35], [1, 0.62]].map(([side, u]) => `M${round(CUP + side * (w * (1 - 0.22 * u) + 5), 1)} ${round(y + h * u - 6, 1)}q5 8 0 10q-5 -2 0 -10Z`).join('') });
    }
    svg.set(word, { class: `middle strong ${s === 'tight' ? 'd' : ''}` }, s === 'mud' ? 'mud again' : s === 'leak' ? 'keeps its shape, gets wet outside' : s === 'tight' ? 'keeps the water in' : s === 'sag' ? 'sunk in the kiln' : peak < 110 ? 'a dry cup, not fired' : heat > 110 ? 'in the kiln' : 'fired, and cool again');
  }
  function warm(v) {
    if (wet && state() === 'mud') peak = 20; // a cup that is mud can't be fired: the next one
    wet = false;
    heat = limit(Math.round(v / 10) * 10, 20, MOST);
    peak = Math.max(peak, heat);
  }
  const pour = () => { if (peak < SAG) { heat = 20; wet = true; } }, fresh = () => { heat = peak = 20; wet = false; };
  stage.drawn(draw);
  stage.numbers(() => `Hottest: **${peak} °C**${peak >= CLAY && peak < SAG ? ` | takes up ${Math.max(1, Math.round(takes()))}% water` : ''}`);
  stage.handle({ at: () => [SX, Y(heat)], way: 'upright', to: (x, y) => warm((LOW - y) / (LOW - TOP) * MOST), axes: [{ label: 'Heat of the kiln in °C', min: 20, max: MOST, step: 20, get: () => heat, set: warm, say: (v) => `${v} degrees` }] });
  stage.buttons([['Cool it, pour water in', pour], ['New cup', fresh]]);
  const set = (t) => () => { fresh(); warm(t); pour(); stage.update(); };
  const film = (t) => async (f) => { await f.press('New cup', 0.2); await f.set(0, t); await f.wait(0.3); await f.press('Cool it, pour water in', 0.7); };
  return { checks: { mud: () => state() === 'mud' && peak >= 110, leak: () => state() === 'leak', tight: () => state() === 'tight' }, solve: { mud: set(400), leak: set(1000), tight: set(1250) }, film: { mud: film(400), leak: film(1000), tight: film(1250) } };
});
