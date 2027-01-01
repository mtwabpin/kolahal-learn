// The same rain on three pots: sand, loam and clay. A finger presses a cloud like a sponge, and the water runs through, stays in the soil or stands on top.
visual('primary-soil-rain', (stage) => {
  const W = 360, H = 326, MOST = 200, COLUMNS = [64, 180, 296], RIM = 112, SOIL = 144, BASE = 212, PRESS = 44;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const WET = mix('info', 62);
  // What a pot of each soil can keep, in ml. Clay could keep the most, but in one shower it lets in only 40 ml.
  const KINDS = [
    { name: 'sand', keeps: 50, color: mix('warn', 25, '#dbb978'), dark: mix('warn', 25, '#a67d3c') },
    { name: 'loam', keeps: 150, color: mix('warn', 12, '#8a6142'), dark: mix('warn', 10, '#5a3c28') },
    { name: 'clay', keeps: 40, color: mix('bad', 18, '#b0674a'), dark: mix('bad', 18, '#7c4230') },
  ];
  let rain = 0;
  const kept = (i) => Math.min(rain, KINDS[i].keeps), rest = (i) => rain - kept(i);
  const through = (i) => (i === 2 ? 0 : rest(i)), puddle = () => rest(2);

  const svg = stage.svg(W, H, 'A cloud over three pots with holes in the bottom: sand, loam and clay. Under each stands a glass');
  const some = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };
  const drops = svg.group(), cloud = svg.group();
  const pots = COLUMNS.map((x, i) => {
    const k = KINDS[i], g = svg.group(), id = `pot${Stage.count = (Stage.count ?? 0) + 1}`, form = `M${x - 46} ${RIM}L${x - 38} ${BASE}H${x + 38}L${x + 46} ${RIM}Z`;
    g.add('clipPath', { id }).append(g.add('path', { d: form }));
    const inside = g.group({ 'clip-path': `url(#${id})` });
    inside.add('rect', { x: x - 50, y: SOIL, width: 100, height: 80, style: `fill:${i === 0 ? mix('warn', 25, '#8d6a35') : k.color};stroke:none` });
    const wet = inside.add('rect', { x: x - 50, y: SOIL, width: 100, style: `fill:${WET};stroke:none` });
    // The grains: large ones with wide gaps, all sizes, or the finest plates without a gap.
    if (i === 0) for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) inside.add('circle', { cx: x - 46 + c * 12 + (r % 2) * 6, cy: SOIL + 6 + r * 11.6, r: 5, style: `fill:${k.color};stroke:${k.dark};stroke-width:.8` });
    if (i === 1) for (let n = 0; n < 74; n++) inside.add('circle', { cx: x - 46 + some(n, 1) * 92, cy: SOIL + 3 + some(n, 2) * 64, r: 1.4 + some(n, 3) * 3.4, style: `fill:${n % 3 ? k.dark : k.color};stroke:none` });
    if (i === 2) for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) inside.add('path', { d: `M${x - 48 + c * 12 + (r % 2) * 6} ${SOIL + 3 + r * 5}h8`, style: `stroke:${k.dark};stroke-width:2.2` });
    const pool = inside.add('rect', { x: x - 50, width: 100, style: `fill:${WET};stroke:none` });
    g.add('path', { d: `M${x - 46} ${RIM}L${x - 38} ${BASE}H${x - 9}M${x + 9} ${BASE}H${x + 38}L${x + 46} ${RIM}`, class: 'f heavy' });
    const drip = g.add('path', { style: `stroke:${WET};stroke-width:4` });
    const water = g.add('rect', { x: x - 32, width: 64, style: `fill:${WET};stroke:none` });
    g.add('path', { d: `M${x - 34} 236L${x - 32} 300H${x + 32}L${x + 34} 236`, class: 'f bold' });
    const words = g.add('text', { x, y: 255, class: 'middle strong a' });
    g.add('text', { x, y: 320, class: 'middle strong' }, k.name);
    return { wet, pool, drip, water, words, top: svg.add('text', { x, y: 105, class: 'middle strong a' }) };
  });

  function draw() {
    const q = rain / MOST, y = 14 + q * PRESS, low = 78, g = low - y;
    cloud.clear(); drops.clear();
    const fat = 1 + q * 0.12;
    for (const [x, r] of [[-112, 0.36], [-62, 0.5], [0, 0.56], [62, 0.5], [112, 0.36]]) cloud.add('ellipse', { cx: 180 + x * fat, cy: low - g * r, rx: 44 * fat, ry: g * r, style: `fill:${mix('info', 20 + (1 - q) * 22, mix('text', 22))};stroke:none` });
    cloud.add('circle', { cx: 180, cy: y + 6, r: 14, class: 'b halo' });
    cloud.add('circle', { cx: 180, cy: y + 6, r: 8, class: 'b grip' });
    if (rain) for (let n = 0; n < 10 + q * 34; n++) { const x = 28 + some(n, 4) * 304, v = 84 + some(n, 5) * 34; if (COLUMNS.some((c) => Math.abs(c - x) < 40) && !(v > 90 && v < 110 && Math.abs(x - COLUMNS[2]) < 34 && puddle() > 9)) drops.add('path', { d: `M${x} ${v}v7`, style: `stroke:${WET};stroke-width:2.4` }); }
    pots.forEach((p, i) => {
      // The water goes down into the soil as far as it is full.
      const deep = (BASE - SOIL) * (i === 2 ? kept(2) / 160 : kept(i) / KINDS[i].keeps), out = through(i), pool = i === 2 ? puddle() / 160 * 30 : 0;
      svg.set(p.wet, { height: deep, 'fill-opacity': i ? 0.55 : 0.8 });
      svg.set(p.pool, { y: SOIL - pool, height: pool });
      svg.set(p.drip, { d: out ? `M${COLUMNS[i]} ${BASE + 3}V${300 - out / 150 * 58}` : '' });
      const high = out / 150 * 58;
      svg.set(p.water, { y: 300 - high, height: high });
      svg.set(p.words, { y: 296 - Math.max(0, high - 22) }, `${out} ml`);
      svg.set(p.top, {}, i === 2 && puddle() ? `${puddle()} ml` : '');
      svg.show(p.top, i === 2 && puddle() > 9);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Rain on each pot: **${rain} ml**`);
  const pour = (v) => { rain = limit(snap(v, 10), 0, MOST); };
  stage.handle({
    at: () => [180, 20 + rain / MOST * PRESS], way: 'upright', to: (x, y) => pour((y - 20) / PRESS * MOST),
    axes: [{ label: 'Press the cloud', min: 0, max: MOST, step: 10, get: () => rain, set: pour, say: (v) => `${v} ml of rain` }],
  });
  const set = (v) => () => { rain = v; stage.update(); };
  return {
    checks: { drip: () => through(0) >= 20, puddle: () => puddle() >= 60, loam: () => through(1) >= 20 },
    solve: { drip: set(70), puddle: set(110), loam: set(200) },
  };
});
