// An eclipse, and why not each month: the finger picks one of the Moons of 2026. At the top it is true to scale how the Earth's or the
// Moon's shadow passes by, in the middle is what can be seen. The path of the Moon is tilted, and it can be pressed flat.
visual('physics-shadow-line', (stage) => {
  const EARTH = 6371, MOON = 1737, RAD = TAU / 360, TILT = 5.1;
  // The full and the new Moons of 2026: the day of the year from 0, how far the Moon is above the line from the Sun through the Earth
  // in degrees, and its distance in thousands of km (worked out with the main terms of Meeus, Astronomical Algorithms, chapter 47).
  const FULL = [[2, 4.29, 363], [31, 2.29, 372], [61, -0.36, 383], [91, -2.88, 394], [120, -4.55, 402], [150, -4.97, 406], [179, -4.06, 405], [209, -2.07, 399], [239, 0.47, 390], [268, 2.91, 380], [298, 4.57, 370], [327, 4.97, 361], [357, 3.91, 357]];
  const NEW = [[17, -3.36, 396], [47, -0.93, 384], [77, 1.79, 373], [106, 3.93, 364], [135, 4.96, 358], [165, 4.69, 357], [194, 3.22, 360], [223, 0.9, 367], [253, -1.65, 376], [282, -3.82, 387], [312, -4.93, 397], [342, -4.6, 405]];
  const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let dark = false, pick = 5, tilt = TILT; // dark: the new Moons
  const list = () => (dark ? NEW : FULL), it = () => list()[pick];
  function date(d) { let k = 0; while (d >= MONTHS[k]) d -= MONTHS[k++]; return `${d + 1} ${NAMES[k]}`; }

  // ---- The numbers ----
  const degrees = (m) => m[1] * tilt / TILT;
  /** How far the Moon passes above the line, in km. */
  const high = (m) => m[2] * 1000 * Math.sin(degrees(m) * RAD);
  // The Earth's full shadow is narrower at the Moon than the Earth is, as the Sun is larger than the Earth.
  const UMBRA = 4600;
  /** 0: no eclipse, 1: a part, 2: all of it, 3: a ring of the Sun is left. */
  function eclipse(m) {
    const h = Math.abs(high(m));
    if (!dark) return h < UMBRA - MOON ? 2 : h < UMBRA + MOON ? 1 : 0;
    return h < EARTH * 0.997 ? (cover(m) > 1 ? 2 : 3) : h < EARTH * 1.54 ? 1 : 0;
  }
  /** How large the Moon looks beside the Sun, from the middle of the lit side of the Earth. */
  const cover = (m) => (MOON / (m[2] * 1000 - EARTH * Math.sqrt(1 - Math.min(1, high(m) / EARTH) ** 2))) / (696000 / 149.6e6) * (m[0] < 90 || m[0] > 270 ? 0.988 : 1.013);

  const W = 360, H = 324, X = 180;
  const svg = stage.svg(W, H, 'The shadow of the Earth from the side, true to scale, what is seen in the sky, and the Moons of the year 2026 above and below the shadow');
  // ---- From the side, to scale ----
  const Y = 52, UNIT = 290 / 384.4 / 1000; // px for a km
  for (const y of [36, 52, 68]) svg.arrow('b bold').to(-4, y, 16, y, 8);
  svg.add('text', { x: X, y: 12, class: 'middle' }, 'from the side, to scale');
  const shade = svg.add('path', { class: 'f solid plain', style: 'fill-opacity:.55' }), line = svg.add('path', { class: 'f dashed' });
  const earth = svg.add('circle', { cy: Y, r: EARTH * UNIT, class: 'a solid plain' }), earthName = svg.add('text', { y: Y + 24, class: 'a middle' }, 'Earth');
  const moon = svg.add('circle', { r: MOON * UNIT, class: 'plain', style: 'fill:var(--text)' }), around = svg.add('circle', { r: 8, class: 'e bold' }), moonName = svg.add('text', { class: 'e' }, 'Moon');

  // ---- What is seen ----
  const SX = 60, SY = 143, S = 32;
  svg.add('rect', { x: 14, y: 100, width: 92, height: 86, rx: 12, style: 'fill:#0d1024;stroke:none' });
  const cut = svg.add('clipPath', { id: 'shadow-line-disc' }), box = svg.add('clipPath', { id: 'shadow-line-box' });
  cut.append(svg.add('circle', { cx: SX, cy: SY, r: S }));
  box.append(svg.add('rect', { x: 14, y: 100, width: 92, height: 86, rx: 12 }));
  const glow = svg.add('circle', { cx: SX, cy: SY, r: S + 5, style: 'fill:none;stroke:#f4f0ff;stroke-width:7;stroke-opacity:.4' });
  const disc = svg.add('circle', { cx: SX, cy: SY, r: S });
  const bite = svg.group({ 'clip-path': 'url(#shadow-line-disc)' }).add('circle', { style: 'stroke:none' });
  const rim = svg.group({ 'clip-path': 'url(#shadow-line-box)' }).add('circle', { style: 'stroke:#fff;stroke-opacity:.5;stroke-dasharray:3 5' });
  const day = svg.add('text', { x: 122, y: 126, class: 'strong' }), what = svg.add('text', { x: 122, y: 147, class: 'strong' }), more = svg.add('text', { x: 122, y: 168 });

  // ---- The year ----
  const LEFT = 14, RIGHT = 286, MID = 256, DEG = 9.6, KNOB = 338;
  const across = (m) => LEFT + m[0] / 364 * (RIGHT - LEFT), up = (m) => MID - degrees(m) * DEG;
  const band = svg.add('rect', { x: 4, width: 306, rx: 4, class: 'f area plain' });
  svg.add('line', { x1: 4, x2: 310, y1: MID, y2: MID, class: 'grid' });
  const bandName = svg.add('text', { x: 310, class: 'end' });
  const curve = svg.add('path', { class: 'f' }), dots = Array.from({ length: 13 }, () => svg.add('circle', { r: 5 }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  NAMES.forEach((n, i) => svg.add('text', { x: LEFT + (i + 0.5) / 12 * (RIGHT - LEFT), y: H - 2, class: 'middle' }, n[0]));
  svg.add('line', { x1: KNOB, x2: KNOB, y1: MID, y2: MID - TILT * DEG, class: 'f' });
  const press = [svg.add('circle', { cx: KNOB, r: 14, class: 'd halo' }), svg.add('circle', { cx: KNOB, r: 8, class: 'd grip' })];
  const slope = svg.add('text', { x: KNOB, y: MID + 32, class: 'd middle strong' });
  svg.add('text', { x: KNOB, y: MID + 48, class: 'd middle' }, 'tilt');

  function draw() {
    const m = it(), h = high(m), kind = eclipse(m), y = Y - h * UNIT, dist = m[2] * 1000 * UNIT;
    const ex = dark ? 330 : 40, mx = dark ? ex - dist : ex + dist;
    svg.set(earth, { cx: ex });
    svg.set(earthName, { x: ex });
    for (const e of [moon, around]) svg.set(e, { cx: mx, cy: y });
    svg.set(moonName, { x: dark ? Math.max(mx, 38) : mx, y: y > Y ? y + 22 : y - 14, class: 'e middle' });
    // The full shadow: behind the Earth it gets slowly narrower, behind the Moon it ends in a point near the Earth.
    const r = EARTH * UNIT, q = UMBRA * UNIT, n = MOON * UNIT;
    svg.set(shade, { d: dark ? `M${mx} ${y - n}L${ex} ${y}L${mx} ${y + n}Z` : `M${ex} ${Y - r}L${ex + 290} ${Y - q}H${W}V${Y + q}H${ex + 290}L${ex} ${Y + r}Z` });
    svg.set(line, { d: dark ? `M${mx} ${y}H${W}` : '' });

    // The disc of the Moon with the round shadow over it, or that of the Sun with the Moon in front.
    svg.set(disc, { style: `fill:${dark ? '#ffd75e' : '#eee9da'};stroke:none` });
    if (dark) {
      const c = cover(m), left = Math.max(0, Math.abs(h) / EARTH - 0.997) * EARTH, gone = kind ? left / (0.543 * EARTH) * 2 * S : 0;
      svg.set(bite, { cx: SX, cy: SY - Math.sign(h) * gone, r: S * (kind === 3 ? Math.min(c, 0.95) : 1.02), style: 'fill:#0d1024;stroke:none' });
    } else svg.set(bite, { cx: SX, cy: SY + h / MOON * S, r: UMBRA / MOON * S, style: `fill:${kind === 2 ? '#a3472c' : '#3b2430'};stroke:none` });
    svg.show(bite, kind > 0);
    svg.show(rim, !dark && kind > 0);
    svg.set(rim, { cx: SX, cy: SY + h / MOON * S, r: UMBRA / MOON * S });
    svg.show(glow, dark && kind === 2);
    svg.set(day, {}, `${date(m[0])} 2026`);
    svg.set(what, { class: `strong ${kind ? 'c' : ''}` }, ['No eclipse', 'A part is covered', 'Total eclipse', 'A ring is left'][kind]);
    const words = dark ? ['The shadow misses the Earth', 'of the Sun, at some places', 'of the Sun, along a narrow strip', 'of the Sun, along a narrow strip'] : ['The Moon misses the shadow', 'of the Moon, by the shadow', 'of the Moon: it looks dark red', ''];
    svg.set(more, {}, words[kind]);

    const wide = (dark ? 1.48 : 0.69) * DEG;
    svg.set(band, { y: MID - wide, height: 2 * wide });
    svg.set(bandName, { y: dark ? MID - wide - 6 : MID + wide + 15 }, dark ? 'meets the Earth' : 'shadow of the Earth');
    const all = list(), p = all.map((o) => [across(o), up(o)]);
    // One smooth line through the Moons.
    svg.set(curve, { d: p.map(([x, z], i) => {
      if (!i) return `M${x} ${z}`;
      const a = p[Math.max(i - 2, 0)], b = p[i - 1], c = p[i], d = p[Math.min(i + 1, p.length - 1)];
      return `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map((v) => v.toFixed(1)).join(' ')}`;
    }).join('') });
    dots.forEach((e, i) => {
      svg.show(e, i < all.length);
      if (i < all.length) svg.set(e, { cx: p[i][0], cy: p[i][1], class: eclipse(all[i]) ? 'c dot' : 'f dot', style: eclipse(all[i]) || dark ? null : 'fill:var(--text)' });
    });
    for (const e of [halo, grip]) svg.set(e, { cx: p[pick][0], cy: p[pick][1] });
    for (const e of press) svg.set(e, { cy: MID - tilt * DEG });
    svg.set(slope, {}, `${say(tilt, 1)}°`);
  }
  stage.drawn(draw);
  const near = (d) => { let best = 0; list().forEach((m, i) => { if (Math.abs(m[0] - d) < Math.abs(list()[best][0] - d)) best = i; }); pick = best; };
  stage.handle({
    at: () => [across(it()), up(it())], way: 'sideways', to: (x) => near((x - LEFT) / (RIGHT - LEFT) * 364),
    axes: [{ label: 'Which Moon of the year', min: 0, max: 12, step: 1, get: () => pick, set: (v) => { pick = Math.min(Math.round(v), list().length - 1); }, say: () => date(it()[0]) }],
  });
  stage.handle({
    at: () => [KNOB, MID - tilt * DEG], way: 'upright', to: (x, y) => { tilt = snap(limit((MID - y) / DEG, 0, TILT), 0.1); },
    axes: [{ label: 'Tilt of the path of the Moon', min: 0, max: TILT, step: 0.1, get: () => tilt, set: (v) => { tilt = snap(v, 0.1); }, say: (v) => `${say(v, 1)} degrees` }],
  });
  // From a full Moon to the new one two weeks later, and back.
  const turn = (on) => { if (on === dark) return; const d = it()[0] + (on ? 15 : -15); dark = on; near(d); };
  stage.choice({ label: 'Which Moons', options: ['Full Moons', 'New Moons'], get: () => (dark ? 1 : 0), set: (i) => turn(!!i) });
  const real = () => tilt > TILT - 0.15;
  return {
    checks: {
      red: () => real() && !dark && eclipse(it()) === 2,
      sun: () => real() && dark && eclipse(it()) > 0,
      flat: () => dark && NEW.every((m) => eclipse(m) > 0),
    },
    solve: {
      red: () => { dark = false; tilt = TILT; near(61); stage.update(); },
      sun: () => { dark = true; tilt = TILT; near(223); stage.update(); },
      flat: () => { if (!dark) turn(true); tilt = 0; stage.update(); },
    },
  };
});
