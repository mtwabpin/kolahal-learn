// An invented continent, and the climate chart of a town on it. The finger carries the town, and the chart is calculated anew from what the chapter says: how far it is from the equator,
// where the belt of rain is in each month, how far the sea is and on which side, and whether mountains stand in the wind. A simple model with curves fitted to real towns, no forecast.
visual('earth-climate-town', (stage) => {
  const W = 360, H = 326, TOP = 62, SCALE = 2.9, MAP = 146, KM = 111 / SCALE, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const Y = (lat) => 8 + (TOP - lat) * SCALE, latAt = (y) => TOP - (y - 8) / SCALE;
  // The coasts: [latitude, west, east], in units of the drawing.
  const COAST = [[61, 52, 92], [57, 30, 112], [52, 22, 124], [46, 20, 130], [40, 25, 132], [34, 24, 130], [27, 18, 126], [20, 14, 120], [12, 18, 122], [5, 30, 128], [-3, 40, 130], [-12, 46, 126], [-20, 44, 120], [-28, 46, 112], [-35, 50, 102], [-41, 60, 88]];
  const between = (list, v, k) => { // list falls in its first value
    if (v >= list[0][0]) return list[0][k];
    for (let i = 1; i < list.length; i++) if (v >= list[i][0]) { const [a, b] = [list[i - 1], list[i]], f = (a[0] - v) / (a[0] - b[0]); return a[k] + (b[k] - a[k]) * f; }
    return list.at(-1)[k];
  };
  const PEAKS = [[60, 56], [55, 50], [50, 47], [45, 47], [40, 50], [36, 50]], ridge = (lat) => between(PEAKS, lat, 1); // the mountains, near the west coast
  let x = 92, lat = 30;
  const bell = (v, wide) => Math.exp(-((v / wide) ** 2));
  /** The mean temperature in °C and the rain in mm of each month. */
  function climate(px, la) {
    const south = la < 0, a = Math.abs(la), west = (px - between(COAST, la, 1)) * KM, east = (between(COAST, la, 2) - px) * KM;
    const mild = between([[0, 1], [25, 0.5], [35, 0.1], [90, 0]].map(([p, q]) => [-p, q]), -a, 1); // near the equator both seas make it mild, farther out the one from which the wind comes
    const inland = (1 - Math.exp(-((Math.max(0, west) / 1150) ** 1.35))) * (1 - mild * 0.7 * Math.exp(-Math.max(0, east) / 500)) * (1 - 0.18 * Math.exp(-Math.max(0, east) / 400));
    const at = (rows) => between(rows.map(([p, q]) => [-p, q]), -a, 1);
    const mean = at([[0, 26.5], [15, 26.5], [25, 23], [35, 16.5], [45, 10], [55, 4], [65, -4]]) + (1 - inland) * at([[0, 0], [30, 0], [45, 3], [60, 5]]);
    const sea = at([[0, 0.8], [20, 2.5], [38, 5.5], [52, 4.5], [65, 6]]), dry = at([[0, 1.2], [20, 7], [30, 10.5], [40, 15], [50, 19], [65, 23]]), half = sea + (dry - sea) * inland;
    const temperature = [], rain = [], over = la > 34 && la < 61 ? px - ridge(la) : null;
    for (let m = 0; m < 12; m++) {
      const time = (m - 6.1 - 0.9 * (1 - inland) + (south ? 6 : 0)) / 12, warm = Math.cos(time * TAU);
      temperature.push(mean + half * warm);
      const belt = 3 + 11.5 * Math.cos((m - 6.8) / 12 * TAU), storms = 50 + 7 * warm; // farther from the equator in summer
      let r = 195 * bell(la - belt, 9.5) + 48 * bell(a, 9);
      r += 95 * bell(a - storms, 12) * (0.22 + 0.95 * Math.exp(-Math.max(0, west) / 1000)); // storms from the west
      r += 120 * bell(a - 29, 11) * Math.exp(-Math.max(0, east) / 800) * (0.4 + 0.6 * Math.max(0, warm)); // wind from the warm sea in the east
      r += 38 * bell(a - 52, 13) * inland * Math.max(0, warm); // showers of the warm land
      if (over !== null) r *= over < 0 ? 1 + 0.9 * bell(over, 14) : over < 46 ? 0.3 + 0.7 * (over / 46) ** 2 : 1;
      rain.push(Math.max(0.5, r));
    }
    return { temperature, rain };
  }

  const svg = stage.svg(W, H, 'A map of an invented continent with a town on it, and the climate chart of the town');
  const clip = svg.add('clipPath', { id: 'climate-map' });
  clip.append(svg.add('rect', { width: MAP, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#climate-map)' });
  map.add('rect', { width: MAP, height: H, class: 'a area plain', style: 'fill-opacity:.3' });
  const shore = [...COAST.map(([l, w]) => [w, Y(l)]), ...[...COAST].reverse().map(([l, , e]) => [e, Y(l)])];
  let d = '';
  shore.forEach(([px, py], k) => { const [nx, ny] = shore[(k + 1) % shore.length]; d += `${k ? 'Q' : 'M'}${k ? `${px} ${round(py, 1)} ` : ''}${round((px + nx) / 2, 1)} ${round((py + ny) / 2, 1)}`; });
  const land = `${d}Q${shore[0][0]} ${round(shore[0][1], 1)} ${round((shore[0][0] + shore[1][0]) / 2, 1)} ${round((shore[0][1] + shore[1][1]) / 2, 1)}Z`;
  map.add('path', { d: land, style: 'fill:var(--card);stroke:none' });
  map.add('path', { d: land, class: 'd area', style: 'fill-opacity:.35;stroke:var(--muted);stroke-width:1.2' });
  for (let k = 0; k < 8; k++) { const l = 59 - k * 3.2, px = ridge(l); map.add('path', { d: `M${px - 7} ${Y(l) + 5}l7 -12l7 12Z`, class: 'f solid', style: 'stroke:var(--card);stroke-width:1' }); }
  map.add('path', { d: `M0 ${Y(0)}H${MAP}`, style: 'stroke:var(--text);stroke-opacity:.6' });
  for (const l of [30, -30]) map.add('path', { d: `M0 ${Y(l)}H${MAP}`, style: 'stroke:var(--text);stroke-opacity:.35;stroke-dasharray:3 5' });
  const names = [[30, '30° N'], [0, 'equator'], [-30, '30° S']].map(([l, t]) => map.add('text', { y: Y(l) + (l === 30 ? 13 : -4), class: 'middle', style: 'fill:var(--text);font-size:12px' }, t));
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const L = 184, R = 326, CT = 44, CB = 262, STEP = (R - L) / 12, MOST = 260, T = (t) => CB - 78 - t * 4.2, P = (r) => CB - Math.min(r, MOST) / MOST * (CB - CT);
  for (const t of [-20, 0, 20]) { svg.add('path', { d: `M${L} ${T(t)}H${R}`, class: t ? 'grid' : 'axis' }); svg.add('text', { x: L - 4, y: T(t) + 4, class: 'c end' }, say(t)); }
  for (const r of [0, 100, 200]) svg.add('text', { x: R + 4, y: P(r) + 4, class: 'a' }, say(r));
  svg.add('text', { x: L - 22, y: CT - 12, class: 'c' }, '°C');
  svg.add('text', { x: R + 4, y: CT - 12, class: 'a' }, 'mm');
  svg.add('path', { d: `M${L} ${CB}H${R}`, class: 'axis' });
  const bars = MONTHS.map((n, m) => { svg.add('text', { x: L + (m + 0.5) * STEP, y: CB + 16, class: 'middle', style: 'fill:var(--text);font-size:12px' }, n[0]); return svg.add('rect', { x: L + m * STEP + 1.5, width: STEP - 3, class: 'a area', style: 'fill-opacity:.55;stroke-width:1' }); });
  const line = svg.add('path', { class: 'c heavy', style: 'stroke-linejoin:round;stroke-linecap:round' });
  const facts = [0, 1].map((k) => svg.add('text', { x: L - 22, y: CB + 40 + k * 18, style: 'fill:var(--text)' }));

  const now = () => climate(x, lat), range = (c) => Math.max(...c.temperature) - Math.min(...c.temperature), sum = (c) => c.rain.reduce((a, b) => a + b);
  function draw() {
    const c = now();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: Y(lat) });
    for (const e of names) svg.set(e, { x: x < 76 ? 110 : 40 }); // on the side where the town isn't
    bars.forEach((b, m) => svg.set(b, { y: P(c.rain[m]), height: CB - P(c.rain[m]) }));
    svg.set(line, { d: c.temperature.map((t, m) => `${m ? 'L' : 'M'}${round(L + (m + 0.5) * STEP, 1)} ${round(T(t), 1)}`).join('') });
    svg.set(facts[0], {}, `Year: ${snap(sum(c), 10)} mm of rain`);
    svg.set(facts[1], {}, `Cold to warm month: ${say(range(c), 0)} °C`);
  }
  stage.drawn(draw);
  const words = (v) => (Math.round(v) ? `${Math.abs(Math.round(v))}° ${v > 0 ? 'north' : 'south'}` : 'on the equator');
  stage.numbers(() => { const c = now(), warm = c.temperature.indexOf(Math.max(...c.temperature)), wet = c.rain.indexOf(Math.max(...c.rain)); return `Town: ${words(lat)} | [c:warmest] in ${MONTHS[warm]} | [a:wettest] in ${MONTHS[wet]}`; });
  const put = (px, la) => { lat = snap(limit(la, -40, 60), 0.5); x = Math.round(limit(px, between(COAST, lat, 1) + 3, between(COAST, lat, 2) - 3)); };
  stage.handle({
    at: () => [x, Y(lat)], to: (px, py) => put(px, latAt(py)),
    axes: [
      { label: 'How far north the town is', min: -40, max: 60, step: 1, get: () => lat, set: (v) => put(x, v), say: words },
      { label: 'How far east the town is', min: 15, max: 130, step: 1, get: () => x, set: (v) => put(v, lat), say: () => `${Math.round((x - between(COAST, lat, 1)) * KM / 100) * 100} kilometers from the west coast` },
    ],
  });
  const share = (c) => { const w = lat > 0 ? [11, 0, 1] : [5, 6, 7], s = lat > 0 ? [5, 6, 7] : [11, 0, 1], of = (l) => l.reduce((a, m) => a + c.rain[m], 0) / 3; return [of(w), of(s)]; };
  const solve = (px, la) => () => { put(px, la); stage.update(); };
  return {
    checks: {
      flat: () => { if (stage.held) return false; const c = now(); return range(c) <= 4.5 && Math.min(...c.rain) >= 60; },
      summer: () => { if (stage.held) return false; const [w, s] = share(now()); return w >= 45 && s <= w / 3; },
      january: () => { if (stage.held) return false; const c = now(); return lat < 0 && range(c) >= 8 && c.temperature.indexOf(Math.max(...c.temperature)) === 0; },
      far: () => !stage.held && range(now()) >= 36,
    },
    solve: { flat: solve(66, 3), summer: solve(30, 37), january: solve(80, -30), far: solve(88, 57) },
  };
});
