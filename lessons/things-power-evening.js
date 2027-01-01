// A day of a country: what it uses, and what sun and wind give. A finger pulls the sun higher, moves the charging of cars to another hour, and gives the country storage.
visual('things-power-evening', (stage) => {
  // An invented country, in GW for each half hour of a day.
  const N = 48, CAR = 12, LONG = 4, hill = (h, at, wide) => Math.exp(-(((h - at + 36) % 24 - 12) ** 2) / (2 * wide * wide));
  const base = (h) => 26 + 11 * hill(h, 8.5, 2.2) + 9 * hill(h, 13, 2.8) + 21 * hill(h, 19.5, 2);
  let sun = 25, cars = 18, store = 0, gray = 0;
  const hour = (k) => (k + 0.5) / 2, sunAt = (h) => (gray ? 0.12 : 1) * sun * Math.max(0, Math.sin((h - 6) / 12 * Math.PI)) ** 1.3 * (h > 6 && h < 18 ? 1 : 0), windAt = (h) => (gray ? 2 : 12 + 3 * Math.cos((h - 2) / 24 * TAU));
  const need = (h) => base(h) + (h > cars && h < cars + LONG ? CAR : 0);
  /** The whole day: storage takes what is too much, and gives it back as soon as something is missing. One day before it shows how full it is at midnight. */
  function plan() {
    let level = 0, out = [];
    for (let day = 0; day < 3; day++) {
      out = [];
      for (let k = 0; k < N; k++) {
        const h = hour(k), use = need(h), wind = windAt(h), light = sunAt(h), rest = use - wind - light, into = Math.min(Math.max(-rest, 0), (store - level) * 2), from = Math.min(Math.max(rest, 0), level * 2);
        level = limit(level + (into - from) / 2, 0, store);
        out.push({ h, use, wind, light, into, from, other: Math.max(rest, 0) - from, spare: Math.max(-rest, 0) - into });
      }
    }
    return out;
  }
  let now = plan();
  const evening = () => now.filter((q) => q.h > 18).reduce((s, q) => s + q.other / 2, 0), spare = () => now.reduce((s, q) => s + q.spare / 2, 0);

  const W = 360, H = 312, svg = stage.svg(W, H, 'A day from midnight to midnight: what a country uses, and where it comes from');
  const X = (h) => 30 + h * 13.5, Y = (v) => 262 - v * 2.1, B = 262;
  for (const v of [25, 50, 75, 100]) { svg.add('path', { d: `M30 ${Y(v)}H354`, class: 'grid' }); svg.add('text', { x: 26, y: Y(v) + 4, class: 'end' }, v); }
  svg.add('text', { x: 26, y: Y(100) - 14, class: 'end' }, 'GW');
  for (const h of [0, 6, 12, 18, 24]) svg.add('text', { x: limit(X(h), 36, 350), y: B + 17, class: h === 24 ? 'end' : 'middle' }, h);
  const areas = Object.fromEntries([['other', 'f'], ['wind', 'a'], ['light', 'b'], ['from', 'd'], ['into', 'd'], ['spare', 'b']].map(([n, c]) => [n, svg.add('path', { class: `${c} area plain`, style: `fill-opacity:${{ other: 0.45, wind: 0.6, light: 0.6, from: 0.8, into: 0.45, spare: 0.18 }[n]}` })]));
  const edge = svg.add('path', { class: 'b' }), line = svg.add('path', { class: 'heavy', style: 'stroke:var(--text);stroke-width:3' });
  svg.add('path', { d: `M30 ${B}H354`, class: 'axis' });
  const car = svg.add('path', { class: 'e bold area' });
  svg.add('path', { d: `M${X(LONG / 2)} 298H${X(24 - LONG / 2)}`, class: 'f' });
  const block = svg.add('rect', { y: 288, height: 20, width: LONG * 13.5, rx: 6, class: 'e solid plain' }), icon_ = svg.add('path', { class: 'plain', style: 'fill:var(--on-accent)' });
  const names = { wind: svg.add('text', { class: 'a strong middle' }, 'wind'), light: svg.add('text', { class: 'b strong middle' }, 'sun'), other: svg.add('text', { class: 'strong middle' }, 'others') };
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), dot = svg.add('circle', { r: 8, class: 'b grip' });

  /** The area between two heights, which are functions of a half hour. */
  const between = (low, high) => `M${now.map((q) => `${round(X(q.h - 0.25), 1)} ${round(Y(high(q)), 1)}H${round(X(q.h + 0.25), 1)}`).join('V').replace(/V([\d.]+) ([\d.]+)H/g, 'V$2H')}${[...now].reverse().map((q) => `V${round(Y(low(q)), 1)}H${round(X(q.h - 0.25), 1)}`).join('')}Z`;
  const top = (q) => q.wind + q.light;
  function draw() {
    svg.set(areas.wind, { d: between(() => 0, (q) => Math.min(q.wind, q.use)) });
    svg.set(areas.light, { d: between((q) => Math.min(q.wind, q.use), (q) => Math.min(top(q), q.use)) });
    svg.set(areas.from, { d: between((q) => Math.min(top(q), q.use), (q) => Math.min(top(q), q.use) + q.from) });
    svg.set(areas.other, { d: between((q) => q.use - q.other, (q) => q.use) });
    svg.set(areas.into, { d: between((q) => q.use, (q) => q.use + q.into) });
    svg.set(areas.spare, { d: between((q) => q.use + q.into, (q) => q.use + q.into + q.spare) });
    svg.set(edge, { d: Array.from({ length: 49 }, (_, k) => { const h = 6 + k / 4; return `${k ? 'L' : 'M'}${round(X(h), 1)} ${round(Y(sunAt(h) + windAt(h)), 1)}`; }).join('') });
    svg.set(line, { d: now.map((q, k) => `${k ? 'L' : 'M'}${round(X(q.h), 1)} ${round(Y(q.use), 1)}`).join('') });
    svg.set(car, { d: Array.from({ length: 17 }, (_, k) => `${k ? 'L' : 'M'}${round(X(cars + k / 4), 1)} ${round(Y(base(cars + k / 4) + CAR), 1)}`).join('') + Array.from({ length: 17 }, (_, k) => `L${round(X(cars + LONG - k / 4), 1)} ${round(Y(base(cars + LONG - k / 4)), 1)}`).join('') + 'Z' });
    svg.set(block, { x: X(cars) });
    const x = X(cars + LONG / 2) - 11;
    svg.set(icon_, { d: `M${x} 301v-4l4 -1l3 -4h8l3 4l4 1v4h-2a2.5 2.5 0 0 1 -5 0h-7a2.5 2.5 0 0 1 -5 0Z` });
    svg.set(names.wind, { x: X(3), y: Y(windAt(3) / 2) + 5 });
    svg.show(names.wind, !gray);
    svg.show(names.light, !gray && sun > 14);
    svg.set(names.light, { x: X(12), y: Y(windAt(12) + Math.min(sun, 42) * 0.45) + 5 });
    svg.set(names.other, { x: X(gray ? 12 : 3), y: Y(gray ? 24 : 22) + 5 });
    svg.show(names.other, now[6].other > 8 || gray);
    for (const e of [halo, dot]) svg.set(e, { cx: X(12), cy: Y(sunAt(12) + windAt(12)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `others in the evening **${Math.round(evening())} GWh** | sun left over [b:${Math.round(spare())} GWh]`);
  const redo = (act) => (v) => { act(v); now = plan(); };
  const setSun = redo((v) => { sun = limit(snap(v, 5), 5, 90); }), setCars = redo((v) => { cars = limit(snap(v, 0.5), 0, 20); }), setStore = redo((v) => { store = v; });
  const pull = stage.handle({ at: () => [X(12), Y(sunAt(12) + windAt(12))], way: 'upright', to: (_, y) => { if (!gray) setSun((B - y) / 2.1 - windAt(12)); }, axes: [{ label: 'Solar panels: power at noon on a clear day', min: 5, max: 90, step: 5, get: () => sun, set: setSun, say: (v) => `${v} gigawatts` }] });
  stage.handle({ at: () => [X(cars + LONG / 2), 298], way: 'sideways', to: (x) => setCars((x - 30) / 13.5 - LONG / 2), axes: [{ label: 'When cars are charged', min: 0, max: 20, step: 0.5, get: () => cars, set: setCars, say: (v) => `from ${say(v)} to ${say(v + LONG)} o'clock` }] });
  stage.slider({ label: 'Storage', color: 'd', min: 0, max: 250, step: 10, get: () => store, set: setStore, say: (v) => `${v} GWh` });
  const sky = (v) => { gray = v; now = plan(); pull.show(!gray); svg.show(halo, !gray); svg.show(dot, !gray); };
  stage.choice({ label: 'The weather', options: ['Clear, some wind', 'Gray and still'], get: () => gray, set: sky });
  const go = (...v) => () => { [sun, cars, store] = v; sky(v[3] ?? 0); stage.update(); };
  const noon = (more) => sunAt(12) + windAt(12) > need(12) + more;
  return {
    checks: { noon: () => !gray && !stage.held && noon(12), cars: () => !gray && !stage.held && noon(0) && cars >= 8 && cars <= 12, store: () => !gray && !stage.held && evening() < 1, gray: () => gray === 1 && store > 0 },
    solve: { noon: go(60, 18, 0), cars: go(60, 10, 0), store: go(85, 10, 250), gray: go(85, 10, 250, 1) },
  };
});
