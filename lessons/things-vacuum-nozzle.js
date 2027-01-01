// A vacuum cleaner from the side: a fan blows air out, and the air of the room presses new air in, through the gap between nozzle and floor.
// How much flows is found where the pressure that the fan makes is used up by the gap, the hose and the bag together.
visual('things-vacuum-nozzle', (stage) => {
  const SHUT = 20000, FREE = 0.045, AIR = 1.2, AROUND = 0.6, HOSE = 3.5e6, BAG = 8e7, MM = 5; // Pa and m³/s of the fan alone; m around the nozzle; Pa for (m³/s)²; units for a millimeter
  const CRUMB = 10, DUST = 20, BIG = 3; // m/s that lift a crumb, and dust that sticks to the floor; mm of a crumb
  let x = 86, high = 12, full = false, shift = 0;
  const inlet = (h) => Math.min(AROUND * h / 1000, 0.0042);
  /** The air that flows, in m³/s: the fan gives less pressure the more flows, and the three narrow places need more. */
  function flow(h = high) {
    const a = inlet(h);
    if (a <= 0) return 0;
    let lo = 0, hi = FREE;
    for (let k = 0; k < 40; k++) { const q = (lo + hi) / 2, need = (AIR / 2 / (0.7 * a) ** 2 + HOSE + (full ? BAG : 0)) * q * q; if (SHUT * (1 - q / FREE) > need) lo = q; else hi = q; }
    return lo;
  }
  const speed = () => (high <= 0 ? 0 : flow() / (AROUND * high / 1000)), under = () => (high <= 0 ? SHUT : AIR / 2 * (flow() / (0.7 * inlet(high))) ** 2);

  const W = 360, H = 316, FLOOR = 276, HALF = 44, svg = stage.svg(W, H, 'A vacuum cleaner from the side: a nozzle over the floor with crumbs and dust, a hose, a bag and a fan');
  svg.add('path', { d: `M6 ${FLOOR}H354v22H6z`, class: 'f area plain' });
  svg.add('path', { d: `M6 ${FLOOR}H354`, class: 'f bold' });
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dirt = [...[150, 192, 238, 290, 326].map((at, i) => ({ at: at + (i % 2) * 5, big: true })), ...Array.from({ length: 34 }, (_, k) => ({ at: 142 + k * 6 + chance() * 4, big: false }))].map((d) => ({ ...d, gone: 0, turn: chance() * 90, e: svg.add(d.big ? 'path' : 'circle', d.big ? { d: 'M-7 -4L-2 -8L6 -6L8 2L1 7L-7 4Z', class: 'b solid' } : { r: 1.9, class: 'b solid', style: 'stroke:none' }) }));
  // The hose with the air in it goes behind the machine: a housing with bag and fan.
  const hose = svg.add('path', { class: 'f', style: 'stroke-width:22;stroke-opacity:.3;stroke-linecap:butt' }), dots = Array.from({ length: 26 }, () => svg.add('circle', { r: 2.6, class: 'a dot' }));
  svg.add('rect', { x: 226, y: 8, width: 128, height: 92, rx: 18, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: 226, y: 8, width: 128, height: 92, rx: 18, class: 'f area bold', style: 'fill-opacity:.14' });
  svg.add('path', { d: 'M240 46C240 20 296 20 296 46S240 74 240 46Z', class: 'e area bold' });
  const inBag = svg.add('path', { d: 'M241 50C246 74 290 72 295 50Q268 42 241 50Z', class: 'b area plain' });
  const fan = svg.add('path', { class: 'd heavy' });
  svg.add('circle', { cx: 322, cy: 46, r: 18, class: 'd bold' });
  svg.add('text', { x: 268, y: 92, class: 'e middle' }, 'bag');
  svg.add('text', { x: 322, y: 92, class: 'd middle' }, 'fan');
  const shell = svg.add('path', { class: 'f area bold' });
  const sides = [svg.arrow('a heavy'), svg.arrow('a heavy')], outs = svg.arrow('a bold');
  const press = [-26, 0, 26].map(() => svg.arrow('a bold'));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), words = svg.add('text', { x: 14, y: 20, class: 'strong' }), more = svg.add('text', { x: 14, y: 38 });
  const low = () => FLOOR - high * MM, hold = () => [x, low() - 62];
  /** The way of the air, from beside the nozzle into the bag: p from 0 to 1, from the left or from the right. */
  const TUBE = () => { const y = low() - 44; return [[x, y], [x, y - 50], [x + 4, 46 + Math.min(60, (y - 50) * 0.2)], [238, 46]]; };
  const bend = (p) => { const [a, b, c, d] = TUBE(), q = 1 - p; return [0, 1].map((i) => q ** 3 * a[i] + 3 * q * q * p * b[i] + 3 * q * p * p * c[i] + p ** 3 * d[i]); };
  const air = (p, s) => { const y = (low() + FLOOR) / 2; if (p < 0.3) return [x + s * (HALF + 46 - p / 0.3 * 84), y]; if (p < 0.42) { const q = (p - 0.3) / 0.12; return [x + s * 6 * (1 - q), y + (low() - 44 - y) * q]; } return bend((p - 0.42) / 0.58); };
  /** The air takes along what it can lift, and what fits through the gap. */
  function suck() {
    const v = speed();
    for (const d of dirt) if (!d.gone && Math.abs(d.at - x) < HALF + 4 && v >= (d.big ? CRUMB : DUST) && (!d.big || high >= BIG)) d.gone = 0.001;
    if (stage.calm) for (const d of dirt) if (d.gone) d.gone = 1;
  }
  function draw() {
    const y = low(), q = flow(), part = q / FREE, t = TUBE();
    svg.set(shell, { d: `M${x - HALF} ${y}V${y - 18}Q${x - HALF} ${y - 28} ${x - 32} ${y - 30}L${x - 11} ${y - 40}V${y - 48}H${x + 11}V${y - 40}L${x + 32} ${y - 30}Q${x + HALF} ${y - 28} ${x + HALF} ${y - 18}V${y}H${x + HALF - 9}V${y - 14}L${x + 11} ${y - 26}H${x - 11}L${x - HALF + 9} ${y - 14}V${y}Z` });
    svg.set(hose, { d: `M${t[0]}C${t[1]} ${t[2]} ${t[3]}` });
    for (const e of [halo, grip]) svg.set(e, { cx: hold()[0], cy: hold()[1] });
    dots.forEach((e, k) => { const p = (k / dots.length + shift) % 1, [a, b] = air(p, k % 2 ? 1 : -1); svg.show(e, q > 0.001); svg.set(e, { cx: a, cy: b }); });
    // The air of the room presses from both sides, and when the nozzle is shut, on its back.
    sides.forEach((a, i) => { const s = i ? 1 : -1, l = 14 + 24 * part; a.show(part > 0.03); if (part > 0.03) a.to(limit(x + s * (HALF + 12 + l), 2, 358), FLOOR - 9, x + s * (HALF + 8), FLOOR - 9, 11); });
    press.forEach((a, i) => { const at = x + [-30, 0, 30][i], on = high <= 0 && i !== 1; a.show(on); if (on) a.to(at, y - 74, at, y - 36, 12); });
    outs.show(part > 0.03);
    if (part > 0.03) outs.to(322, 26, 322, 26 - 8 - 12 * part, 9);
    svg.set(fan, { d: [0, 1, 2, 3].map((k) => { const a = shift * 30 + k * Math.PI / 2; return `M322 46L${round(322 + 13 * Math.cos(a), 1)} ${round(46 + 13 * Math.sin(a), 1)}`; }).join('') });
    svg.show(inBag, full);
    for (const d of dirt) {
      svg.show(d.e, d.gone < 1);
      const from = [d.at, FLOOR - (d.big ? 7 : 1.5)], g = d.gone, [px, py] = !g ? from : g < 0.25 ? [from[0] + (x - from[0]) * g / 0.25, from[1] + (low() - 44 - from[1]) * (g / 0.25) ** 2] : bend((g - 0.25) / 0.75);
      svg.set(d.e, d.big ? { transform: `translate(${round(px, 1)} ${round(py, 1)}) rotate(${round(d.turn + g * 400)})` } : { cx: px, cy: py });
    }
    const v = speed(), say_ = high <= 0 ? ['Shut: nothing flows', 'air holds the nozzle down'] : v < CRUMB ? ['Too slow', 'it passes over the dirt'] : v < DUST ? high < BIG ? ['Lifts nothing', 'too narrow, and too slow'] : ['Lifts crumbs', 'too slow for fine dust'] : high < BIG ? ['Lifts dust', 'too narrow for crumbs'] : ['Lifts both', ''];
    svg.set(words, {}, say_[0]);
    svg.set(more, {}, say_[1]);
  }
  stage.motion((s) => { shift = (shift + s * flow() / FREE * 0.8) % 1; suck(); for (const d of dirt) if (d.gone && d.gone < 1) d.gone = Math.min(1, d.gone + s * 1.6); draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => { suck(); return `Gap: **${say(high, 2)} mm** | Air: **${say(flow() * 1000, 0)} L/s** | Its speed there: **${say(speed(), 0)} m/s** | Inside: **${say(under() / 1000, 1)} kPa** below outside`; });
  const left = (big) => dirt.filter((d) => d.big === big && !d.gone).length;
  const put = (a, h) => { const to = [limit(a, 60, 300), limit(h, 0, 20)], n = Math.ceil(Math.max(Math.abs(to[0] - x) / 8, Math.abs(to[1] - high) * 2, 1)), from = [x, high]; for (let k = 1; k <= n; k++) { x = from[0] + (to[0] - from[0]) * k / n; high = from[1] + (to[1] - from[1]) * k / n; suck(); } };
  stage.handle({
    at: hold, to: (a, b) => { let h = (FLOOR - b - 62) / MM; if (h < 0.3) h = 0; put(a, Math.round(h * 4) / 4); },
    axes: [
      { label: 'The nozzle, from left to right', min: 60, max: 300, step: 10, get: () => x, set: (v) => put(v, high), say: (v) => `${say((v - 60) / 24, 0)} of 10` },
      { label: 'The gap under the nozzle', min: 0, max: 20, step: 0.5, get: () => high, set: (v) => put(x, v), say: (v) => `${say(v, 1)} mm` },
    ],
  });
  stage.choice({ label: 'The bag', options: ['Bag empty', 'Bag full of dust'], get: () => (full ? 1 : 0), set: (i) => { full = i === 1; } });
  const sweep = (h) => { put(x, h); put(300, h); put(60, h); };
  return {
    checks: { crumbs: () => left(true) === 0, shut: () => high <= 0, dust: () => left(false) === 0, full: () => full && high >= 1.25 && high <= 3 },
    solve: { crumbs() { full = false; sweep(3.5); stage.update(); }, shut() { put(x, 0); stage.update(); }, dust() { full = false; sweep(1.5); stage.update(); }, full() { full = true; put(x, 2); stage.update(); } },
    film: {
      crumbs: async (f) => { await f.set(0, 86, 3.5); await f.set(0, 300, 3.5); await f.wait(0.5); },
      shut: async (f) => { await f.set(0, 200, 0); await f.wait(0.8); },
      dust: async (f) => { await f.set(0, 300, 1.5); await f.set(0, 120, 1.5); await f.wait(0.5); },
      full: async (f) => { await f.press('Bag full of dust', 0.3); await f.set(0, 200, 2); await f.wait(0.8); },
    },
  };
});
