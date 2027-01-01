// Three kinds of teeth over the same piece of carrot. A finger pushes each down: the edge cuts, the point holds and tears, the wide one crushes.
visual('primary-teeth-cut-crush', (stage) => {
  const W = 360, H = 270, TOP = 128, BED = 172, DEEP = 92, WIDE = 76, COLUMNS = [62, 180, 298];
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const GUM = mix('bad', 55, '#e8a0a0'), TOOTH = mix('text', 5, '#fffdf6'), EDGE = mix('text', 45, '#6a6480'), CARROT = mix('warn', 45, '#ec7f2b'), CUT = mix('warn', 40, '#f7b066');
  // How far each tooth is down, and how far the pointed one is pulled aside.
  const down = [0, 0, 0];
  let side = 0, torn = false, ready = [true, true, true], level = 0;
  /** What the edge has made of the carrot: the widths of its pieces. The next bite cuts the widest one. */
  let pieces = [WIDE];
  const widest = () => pieces.indexOf(Math.max(...pieces));
  let under = 0; // the piece that lies under the edge

  // Each bite of the wide tooth breaks every piece into about three.
  const CRUMBS = [1, 3, 9, 27], GOAL = 27;
  const counts = () => [pieces.length, torn ? 2 : 1, CRUMBS[level]];

  function press(i, d) {
    down[i] = limit(Math.round(d), 0, DEEP);
    if (down[i] < 30) { if (!ready[i] && i === 0 && down[i] < 12) under = widest(); if (down[i] < 12) ready[i] = true; }
    if (down[i] < DEEP - 6 || !ready[i]) return;
    ready[i] = false;
    if (i === 0 && pieces.length < 6) { const w = pieces[under]; pieces.splice(under, 1, w / 2, w / 2); }
    if (i === 2) level = Math.min(level + 1, CRUMBS.length - 1);
  }
  /** With the point in the carrot, a pull to the side tears it. */
  function pull(x) {
    side = limit(Math.round(x), -26, 26);
    if (down[1] >= 64 && Math.abs(side) >= 18) torn = true;
  }

  const svg = stage.svg(W, H, 'A front tooth with a thin edge, a corner tooth with a point and a back tooth with a wide top, each over a piece of carrot');
  const food = svg.group(), teeth = svg.group();
  const shape = (g, d, color, edge = EDGE, w = 1.6) => g.add('path', { d, style: `fill:${color};stroke:${edge};stroke-width:${w}` });
  // The lower teeth keep still.
  for (const [i, x] of COLUMNS.entries()) {
    const low = [`M${x - 9} ${BED + 34}L${x - 3} ${BED + 3}H${x + 3}L${x + 9} ${BED + 34}Z`, `M${x - 13} ${BED + 34}Q${x - 12} ${BED + 14} ${x} ${BED + 3}Q${x + 12} ${BED + 14} ${x + 13} ${BED + 34}Z`, `M${x - 32} ${BED + 34}V${BED + 8}q8 -8 16 0q8 -8 16 0q8 -8 16 0q8 -8 16 0V${BED + 34}Z`][i];
    shape(svg, low, TOOTH);
    svg.add('rect', { x: x - 46, y: BED + 28, width: 92, height: 24, rx: 12, style: `fill:${GUM};stroke:none` });
    svg.add('text', { x, y: BED + 72, class: 'middle strong' }, ['front tooth', 'corner tooth', 'back tooth'][i]);
  }
  const words = COLUMNS.map((x, i) => svg.add('text', { x, y: BED + 92, class: `${'adc'[i]} middle strong` }));
  const slab = (x, w, top = TOP, bottom = BED) => food.add('rect', { x, y: top, width: Math.max(w, 1), height: bottom - top, rx: Math.min(7, w / 3), style: `fill:${CARROT};stroke:${CUT};stroke-width:2` });

  function cutFood(x) {
    // The edge goes in and pushes the two sides apart.
    const tip = TOP - 14 + down[0] * 0.66, into = limit((tip - TOP) / (BED - TOP), 0, 1);
    const whole = ready[0] || pieces.length === 1, GAP = 5, i = Math.min(under, pieces.length - 1);
    let left = -pieces.slice(0, i).reduce((s, w) => s + w + GAP, 0) - (whole ? pieces[i] / 2 : pieces[i] + GAP / 2);
    pieces.forEach((w, k) => {
      if (k === i && whole && into > 0) {
        const v = 9 * into, y = TOP + into * (BED - TOP);
        food.add('path', { d: `M${x - w / 2 + 3} ${TOP}H${x - v}L${x} ${y}L${x + v} ${TOP}H${x + w / 2 - 3}q3 0 3 5V${BED - 5}q0 5 -3 5H${x - w / 2 + 3}q-3 0 -3 -5V${TOP + 5}q0 -5 3 -5Z`, style: `fill:${CARROT};stroke:${CUT};stroke-width:2` });
      } else slab(x + left, w);
      left += w + GAP;
    });
  }
  function tearFood(x) {
    const tip = TOP - 14 + down[1] * 0.66, into = limit((tip - TOP) / (BED - TOP), 0, 1), w = 9 * into;
    if (!torn) {
      slab(x - WIDE / 2, WIDE);
      if (into) food.add('path', { d: `M${x - w} ${TOP}L${x} ${TOP + into * (BED - TOP)}L${x + w} ${TOP}Z`, style: `fill:${mix('text', 40, '#7a3a10')};stroke:none` });
      return;
    }
    // Torn, not cut: both sides have a rough edge.
    // The piece on one side goes along with the tooth.
    const rough = (s, open) => [0, 7, -3, 6, -2, 4].map((r, k) => `L${x + s * (open + r)} ${TOP + k * (BED - TOP) / 5}`).join('');
    for (const s of [-1, 1]) { const o = Math.max(0, side * s) * 0.9 + 4; food.add('path', { d: `M${x + s * (WIDE / 2 + o)} ${TOP}${rough(s, o)}L${x + s * (WIDE / 2 + o)} ${BED}Z`, style: `fill:${CARROT};stroke:${CUT};stroke-width:2` }); }
  }
  function crushFood(x) {
    const n = CRUMBS[level], tip = TOP - 14 + down[2] * 0.6;
    const tall = Math.min([BED - TOP, 32, 22, 14][level], Math.max(BED + 2 - tip - 1, 7));
    if (!level) { const w = WIDE * Math.min(1.25, 1 + (BED - TOP - tall) * 0.006); slab(x - w / 2, w, BED - tall); return; }
    const across = [0, 3, 3, 9][level], rows = n / across, w = [0, 84, 88, 94][level] / across, h = tall / rows;
    for (let k = 0; k < n; k++) {
      const c = k % across, r = Math.floor(k / across), j = (q) => Math.sin(k * 12.9 + q * 78.2) * 0.5; // the same crumbs each time
      const cx = x + (c - (across - 1) / 2) * w + j(1) * w * 0.3, cy = BED - (r + 0.5) * h + j(2) * h * 0.2, a = Math.min(w * 0.46, 20), b = h * 0.48;
      food.add('path', { d: `M${cx - a} ${cy + b * 0.3}L${cx - a * 0.4} ${cy - b}L${cx + a * 0.7} ${cy - b * 0.8}L${cx + a} ${cy + b * 0.5}L${cx} ${cy + b}Z`, style: `fill:${CARROT};stroke:${CUT};stroke-width:1.3` });
    }
  }
  function draw() {
    food.clear(); teeth.clear();
    cutFood(COLUMNS[0]); tearFood(COLUMNS[1]); crushFood(COLUMNS[2]);
    COLUMNS.forEach((c, i) => {
      const x = c + (i === 1 ? side : 0), y = TOP - 14 + down[i] * (i === 2 ? 0.6 : 0.66), top = y - 66;
      shape(teeth, [`M${x - 15} ${top}V${y - 40}L${x - 2} ${y}H${x + 3}L${x + 11} ${y - 40}V${top}Z`, `M${x - 19} ${top}V${y - 44}Q${x - 18} ${y - 14} ${x} ${y}Q${x + 5} ${y - 12} ${x + 14} ${y - 22}Q${x + 20} ${y - 32} ${x + 19} ${top}Z`, `M${x - 36} ${top}V${y - 8}q9 12 18 2q9 12 18 2q9 10 18 -2q9 10 18 -2V${top}Z`][i], TOOTH);
      teeth.add('rect', { x: x - 46, y: top - 24, width: 92, height: 42, rx: 16, style: `fill:${GUM};stroke:none` });
      teeth.add('circle', { cx: x, cy: top - 4, r: 14, class: `${'adc'[i]} halo` });
      teeth.add('circle', { cx: x, cy: top - 4, r: 8, class: `${'adc'[i]} grip` });
      const n = counts()[i];
      svg.set(words[i], {}, n === 1 ? '1 piece' : `${n} ${i === 2 ? 'crumbs' : 'pieces'}`);
    });
  }
  stage.drawn(draw);
  const gripY = (i) => TOP - 84 + down[i] * (i === 2 ? 0.6 : 0.66);
  const NAMES = ['Front tooth', 'Corner tooth', 'Back tooth'];
  COLUMNS.forEach((c, i) => stage.handle({
    at: () => [c + (i === 1 ? side : 0), gripY(i)], way: i === 1 ? undefined : 'upright',
    to: (x, y) => { press(i, (y - TOP + 84) / (i === 2 ? 0.6 : 0.66)); if (i === 1) pull(x - c); },
    axes: [{ label: `${NAMES[i]}, down`, min: 0, max: DEEP, step: 2, get: () => down[i], set: (v) => press(i, v) },
      ...(i === 1 ? [{ label: `${NAMES[i]}, to the side`, min: -26, max: 26, step: 2, get: () => side, set: pull }] : [])],
  }));
  const bite = (i) => { press(i, 0); press(i, DEEP); };
  return {
    checks: { cut: () => pieces.length >= 2, tear: () => torn, crush: () => CRUMBS[level] >= GOAL },
    solve: {
      cut: () => { bite(0); stage.update(); },
      tear: () => { bite(1); pull(24); stage.update(); },
      crush: () => { while (CRUMBS[level] < GOAL) bite(2); press(2, 16); stage.update(); },
    },
    film: {
      cut: async (film) => { await film.set(0, DEEP); },
      tear: async (film) => { await film.set(1, DEEP, 0); await film.set(1, DEEP, 24); },
      crush: async (film) => { for (let k = 0; k < 3; k++) { if (k) await film.set(2, 0); await film.set(2, DEEP); } await film.set(2, 16); },
    },
  };
});
