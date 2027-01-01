// Snow that becomes ice by the weight of the snow on it. A yellow layer, the snow of one year, is pulled down: that is, the years after it fall on top of it. Density and
// age at each depth come from the formula of Herron and Langway (1980), which fits what is found in bore holes. A lens beside it shows the grains and the air between them.
visual('earth-ice-firn', (stage) => {
  const W = 360, H = 320, TOP = 30, LOW = 306, DEEP = 120, ICE = 917, SHUT = 830; // density in kg/m³; SHUT is where the pores are closed
  const PLACES = [{ cold: -31, snow: 0.22, start: 340 }, { cold: -54.5, snow: 0.026, start: 350 }]; // mean temperature in °C and snow in a year, as meters of water
  let place = 0, depth = 0;

  // ---- The numbers ----
  /** Density, years of snow on top, and the height of one year's layer, for each half meter. */
  const tables = PLACES.map(({ cold, snow, start }) => {
    const k0 = 11 * Math.exp(-10160 / 8.314 / (cold + 273.15)) * snow, k1 = 575 * Math.exp(-21400 / 8.314 / (cold + 273.15)) * Math.sqrt(snow), list = [];
    let d = start / 1000, t = 0;
    for (let n = 0; n <= DEEP * 20; n++) {
      if (n % 10 === 0) list.push({ density: d * 1000, years: t, layer: snow / d });
      const dt = 0.05 * d / snow;
      // Loose snow packs until 550 kg/m³. From there on the grains themselves have to give way.
      d += (d < 0.55 ? k0 : k1) * (ICE / 1000 - d) * dt;
      t += dt;
    }
    return list;
  });
  const at = (m = depth) => tables[place][limit(Math.round(m * 2), 0, DEEP * 2)];
  const closes = (p = place) => tables[p].findIndex((v) => v.density >= SHUT) / 2;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A hole in a snow field, 120 m deep, with the snow of one year as a yellow layer, and a lens that shows its grains');
  const Y = (m) => TOP + m / DEEP * (LOW - TOP), L = 46, R = 128, CX = 246, CY = 150, RAD = 92;
  const shades = Array.from({ length: 40 }, (_, i) => svg.add('rect', { x: L, y: Y(i * 3), width: R - L, height: (LOW - TOP) / 40 + 0.5 }));
  const years = svg.add('path', { style: 'stroke:var(--card);stroke-width:1.5;stroke-opacity:.9' });
  svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' });
  for (const m of [0, 20, 40, 60, 80, 100, 120]) svg.add('text', { x: L - 7, y: Y(m) + 4, class: 'end' }, m ? `${m} m` : '0 m');
  const shut = svg.add('path', { class: 'a dashed', style: 'stroke-width:2' });
  const layer = svg.add('rect', { x: L - 3, width: R - L + 6, class: 'b solid' });
  const clip = svg.add('clipPath', { id: 'earth-firn-clip' });
  clip.append(svg.add('circle', { cx: CX, cy: CY, r: RAD }));
  const link = svg.add('path', { class: 'b', style: 'stroke-opacity:.7' });
  svg.add('circle', { cx: CX, cy: CY, r: RAD, style: 'fill:var(--card);stroke:none' });
  const lens = svg.group({ 'clip-path': 'url(#earth-firn-clip)' });
  svg.add('circle', { cx: CX, cy: CY, r: RAD, class: 'b bold' });
  const kind = svg.add('text', { x: CX, y: CY + RAD + 24, class: 'strong middle' }), what = svg.add('text', { x: CX, y: CY + RAD + 44, class: 'middle' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const hold = () => [(L + R) / 2, Y(depth)], ICY = 'fill:color-mix(in srgb, var(--info) 42%, var(--card));stroke:var(--info);stroke-width:1.2';
  /** A number from 0 to 1 for a place in the lens, the same each time. */
  const some = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  /** What the lens shows: as much of it is ice as the density says. */
  function grains(density) {
    lens.clear();
    const part = density / ICE, gap = 19 + 16 * limit((part - 0.37) / 0.6, 0, 1), rows = Math.ceil(RAD / gap / 0.866) + 1;
    const open = part < 0.905;
    if (!open) lens.add('circle', { cx: CX, cy: CY, r: RAD, style: 'fill:color-mix(in srgb, var(--info) 42%, var(--card));stroke:none' });
    for (let j = -rows; j <= rows; j++) {
      for (let i = -rows; i <= rows; i++) {
        const x = CX + (i + (j % 2 ? 0.5 : 0)) * gap, y = CY + j * gap * 0.866, loose = open ? gap * 0.24 * (1 - part) * 2 : 0;
        if (Math.hypot(x - CX, y - CY) > RAD + gap) continue;
        if (open) lens.add('circle', { cx: x + (some(i, j) - 0.5) * loose, cy: y + (some(i, j, 1) - 0.5) * loose, r: gap * Math.sqrt(part * 0.866 / Math.PI) * (0.9 + 0.2 * some(i, j, 2)), style: ICY });
        else {
          // The pores are closed: what air is left sits in round bubbles between the grains, two for each grain.
          const r = gap * Math.sqrt(Math.max(0, 1 - part) * 0.866 / 2 / Math.PI);
          if (r > 0.4) for (const [u, v] of [[0.5, 0.29], [0, 0.58]]) lens.add('circle', { cx: x + u * gap + (some(i, j) - 0.5) * 3, cy: y + v * gap + (some(i, j, 1) - 0.5) * 3, r: r * (0.8 + 0.4 * some(i, j, 2)), style: 'fill:var(--card);stroke:var(--info);stroke-width:1.2' });
        }
      }
    }
  }
  function draw() {
    const v = at(), table = tables[place];
    shades.forEach((e, i) => svg.set(e, { style: `fill:color-mix(in srgb, var(--info) ${Math.round(4 + 50 * limit((table[i * 6 + 3].density - 330) / 580, 0, 1) ** 1.3)}%, var(--card));stroke:none` }));
    // A line for each so many years: they lie closer and closer, as the layers get thinner.
    const each = place ? 200 : 20;
    let d = '', next = each;
    table.forEach((p, i) => { if (p.years >= next) { d += `M${L} ${Y(i / 2).toFixed(1)}H${R}`; next += each; } });
    svg.set(years, { d });
    const y = Y(depth), thick = Math.max(2.5, 9 * v.layer / table[0].layer);
    svg.set(layer, { y: y - thick / 2, height: thick });
    svg.set(shut, { d: `M${L - 4} ${Y(closes())}H${R + 8}` });
    svg.set(link, { d: `M${R + 3} ${y}L${CX - RAD * 0.94} ${CY + limit((y - CY) * 0.3, -32, 32)}` });
    grains(v.density);
    const name = v.years < 1 ? 'snow' : v.density < SHUT ? 'firn: old, packed snow' : 'ice';
    svg.set(kind, {}, name);
    svg.set(what, {}, v.density < SHUT ? 'air moves between the grains' : 'the air is shut in bubbles');
    for (const e of [halo, grip]) svg.set(e, { cx: (L + R) / 2, cy: y });
    svg.set(ways, { d: `M${(L + R) / 2 - 4} ${y - 19}l4 -5l4 5M${(L + R) / 2 - 4} ${y + 19}l4 5l4 -5` });
  }
  stage.drawn(draw);
  stage.numbers(() => { const v = at(), n = v.years < 100 ? Math.round(v.years) : v.years < 1000 ? Math.round(v.years / 10) * 10 : Math.round(v.years / 100) * 100; return `**${n} years** of snow on it | 1 m³ weighs **${Math.round(v.density / 10) * 10} kg** | layer: **${v.layer < 0.1 ? `${say(v.layer * 1000, 0)} mm` : `${say(v.layer * 100, 0)} cm`}**`; });
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { depth = limit(Math.round((y - TOP) / (LOW - TOP) * DEEP), 0, DEEP); },
    axes: [{ label: 'Depth of the yellow layer', min: 0, max: DEEP, step: 1, get: () => depth, set: (v) => { depth = v; }, say: (v) => `${v} m` }],
  });
  stage.choice({ label: 'Place', options: ['Inner Greenland', 'Inner Antarctica'], get: () => place, set: (v) => { place = v; } });
  const put = (p, m) => () => { place = p; depth = m; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { twice: still(() => place === 0 && Math.round(at().density / 10) >= 68), ice: still(() => place === 0 && at().density >= SHUT), cold: still(() => place === 1 && at().density >= SHUT) },
    solve: { twice: put(0, 48), ice: put(0, 84), cold: put(1, 108) },
  };
});
