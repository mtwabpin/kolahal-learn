// The air of the tropics, cut from south to north: it rises in a belt of rain and sinks at about 30° on both sides. The belt moves through the year. The finger moves a town and the month.
// Where the belt is in each quarter of a month is measured: read from figure 2 of Schneider, Bischoff and Haug, Nature 513 (2014), over the Pacific and from 65° to 95° east.
visual('earth-rain-belt', (stage) => {
  const W = 360, H = 326, GROUND = 158, TOP = 34, X = (lat) => 180 + lat * 4.3, BASE = 302, TALL = 74, LEFT = 14, STEP = 27.8;
  const WEEK = [
    [7, 6.3, 6.1, 6.2, 6.4, 5.8, 5.7, 5.5, 5.5, 5.1, 5.1, 5.1, 4.6, 4.8, 5, 5.3, 6.2, 6.3, 6.5, 6.5, 7.4, 7.1, 7.9, 8.1, 7.8, 8, 8.2, 7.9, 8.4, 8.6, 9.2, 9.6, 9.2, 8.6, 8.6, 8.3, 8.7, 8.6, 8.4, 8.4, 9, 7.7, 8.3, 8.1, 7.7, 7.5, 7.4, 7],
    [-6.8, -6.5, -5.4, -6.3, -9.1, -8.8, -7.9, -8.2, -9.9, -7.3, -8.1, -10.4, -10.5, -6.5, -1.4, 1.3, 2.2, 3.8, 6.9, 10.6, 13.7, 16.1, 18.3, 19.4, 19.6, 19.8, 20, 19.8, 19.9, 19.9, 19.2, 19, 16.9, 8.7, -2.7, -5.3, -6, -4.4, -2, -0.9, -2.9, -4.1, -4.6, -5.3, -5.5, -4.5, -3.9, -4.3],
  ], BELT = WEEK.map((w) => Array.from({ length: 12 }, (_, m) => w.slice(4 * m, 4 * m + 4).reduce((a, b) => a + b) / 4)), SUN = [-21, -13, -2, 10, 19, 23, 21, 14, 3, -8, -18, -23];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  let place = 0, town = 15, month = 2;
  const near = (lat, at) => Math.exp(-(((lat - at) / 6) ** 2)), rain = (lat, m) => WEEK[place].slice(4 * m, 4 * m + 4).reduce((sum, at) => sum + near(lat, at), 0) / 4, wet = (lat, m) => rain(lat, m) > 0.2, count = () => MONTHS.filter((_, m) => wet(town, m)).length;
  const inland = () => place === 1 && town >= 8; // a place in the sea is an island
  const words = (v) => (v ? `${Math.abs(v)}° ${v > 0 ? 'north' : 'south'}` : 'on the equator');

  const svg = stage.svg(W, H, 'The air from 40 degrees south to 40 degrees north, with a belt of rain, and the rain of a town in each month');
  svg.add('rect', { x: 0, y: 0, width: W, height: GROUND, class: 'a area plain', rx: 8, style: 'fill-opacity:.1' });
  const sun = svg.add('circle', { cy: 14, r: 9, class: 'b solid plain' });
  const loops = [-1, 1].map(() => ({ loop: svg.add('path', { class: 'f', style: 'stroke-width:2.5;stroke-dasharray:1 7;stroke-linecap:round' }), up: svg.arrow('f bold'), down: svg.arrow('c bold'), high: svg.arrow('f bold'), low: svg.arrow('e bold') }));
  const sea = svg.add('rect', { x: 0, y: GROUND, width: W, height: 14, class: 'a area plain', style: 'fill-opacity:.55' }), land = svg.add('rect', { x: X(8), y: GROUND, width: W - X(8), height: 14, style: 'fill:var(--card);stroke:none' });
  const green = svg.add('rect', { x: X(8), y: GROUND, width: W - X(8), height: 14, class: 'd area plain', style: 'fill-opacity:.55' });
  const drops = svg.add('path', { class: 'a', style: 'stroke-width:2;stroke-linecap:round' });
  const cloud = svg.add('path', { style: 'fill:var(--card);stroke:var(--text);stroke-width:1.6;stroke-linejoin:round' });
  const dry = [-1, 1].map(() => svg.add('text', { y: GROUND - 32, class: 'middle c' }, 'dry'));
  for (const v of [-30, 0, 30]) svg.add('text', { x: X(v), y: GROUND + 28, class: 'middle', style: 'fill:var(--muted)' }, v ? `${Math.abs(v)}° ${v < 0 ? 'S' : 'N'}` : 'equator');
  const home = svg.add('path', { class: 'e grip', style: 'stroke-width:2;stroke-linejoin:round' }), halo = svg.add('circle', { cy: GROUND + 2, r: 17, class: 'e halo' });

  const title = svg.add('text', { x: LEFT, y: 204, style: 'fill:var(--text)' }, 'Rain in the town, month by month');
  const bars = MONTHS.map((n, m) => {
    const x = LEFT + m * STEP;
    svg.add('text', { x: x + STEP / 2, y: BASE + 18, class: 'middle', style: 'fill:var(--text)' }, n[0]);
    return svg.add('rect', { x: x + 4, width: STEP - 8, class: 'a solid plain' });
  });
  svg.add('path', { d: `M${LEFT} ${BASE}H${LEFT + 12 * STEP}`, class: 'axis' });
  const mark = svg.add('path', { class: 'b bold' }), ring = svg.add('circle', { cy: BASE - TALL - 2, r: 14, class: 'b halo' }), knob = svg.add('circle', { cy: BASE - TALL - 2, r: 8, class: 'b grip' });

  let run = 0;
  function draw() {
    const at = BELT[place][month], x = X(at);
    svg.set(sun, { cx: X(SUN[month]) });
    for (const e of [land, green]) svg.show(e, place === 1);
    loops.forEach(({ loop, up, down, high, low }, k) => {
      const s = k ? 1 : -1, far = X(s * 30), wide = Math.abs(far - x), on = wide > 50, a = x + s * 15, b = far, top = TOP + 6, foot = GROUND - 22;
      for (const e of [loop]) svg.show(e, on);
      for (const e of [up, down, high, low]) e.show(false);
      svg.set(dry[k], { x: far + s * 24 });
      if (!on) return;
      svg.set(loop, { d: `M${a} ${foot}V${top + 12}Q${a} ${top} ${a + s * 12} ${top}H${b - s * 12}Q${b} ${top} ${b} ${top + 12}V${foot - 12}Q${b} ${foot} ${b - s * 12} ${foot}Z`, 'stroke-dashoffset': -run });
      const mid = (a + b) / 2;
      high.to(mid - s * 16, top, mid + s * 16, top);
      low.to(mid + s * 20, foot, mid - s * 20, foot);
      down.to(b, 76, b, 108);
    });
    let c = `M${x - 26} ${GROUND - 46}`;
    c += `q-14 -2 -10 -16q-8 -14 6 -20q-4 -16 10 -18q4 -14 20 -12q16 -2 20 12q14 2 10 18q14 6 6 20q4 14 -10 16Z`;
    svg.set(cloud, { d: c });
    let d = '';
    for (let k = 0; k < 14; k++) { const px = x - 26 + k * 4, off = (k * 17 + run * 1.5) % 34; d += `M${round(px, 1)} ${round(GROUND - 42 + off, 1)}l-1 6`; }
    svg.set(drops, { d });
    const tx = X(town);
    svg.set(home, { d: `M${tx - 9} ${GROUND + 9}v-11l9 -8l9 8v11Z` });
    svg.set(halo, { cx: tx });
    bars.forEach((b, m) => { const h = rain(town, m) * (TALL - 14); svg.set(b, { y: BASE - h, height: h, style: `fill-opacity:${wet(town, m) ? 1 : 0.45}` }); });
    const mx = LEFT + (month + 0.5) * STEP;
    svg.set(mark, { d: `M${mx} ${BASE - TALL - 2}V${BASE}`, style: 'stroke-opacity:.6' });
    for (const e of [ring, knob]) svg.set(e, { cx: mx });
    svg.set(title, {}, `Rain ${inland() ? 'in the town' : 'on the island'}, month by month`);
  }
  stage.drawn(draw);
  stage.motion((s) => { run = (run + s * 14) % 1088; draw(); });
  stage.numbers(() => `${MONTHS[month]}: belt ${words(Math.round(BELT[place][month]))} | [e:${inland() ? 'Town' : 'Island'}] ${words(town)}: **${count()}** rainy ${count() === 1 ? 'month' : 'months'}`);
  const setTown = (v) => { town = Math.round(limit(v, -38, 38)); }, setMonth = (m) => { month = limit(Math.round(m), 0, 11); };
  stage.handle({
    at: () => [X(town), GROUND + 2], way: 'sideways', to: (x) => setTown((x - 180) / 4.3),
    axes: [{ label: 'How far north the place is', min: -38, max: 38, step: 1, get: () => town, set: setTown, say: (v) => `${words(v)}, ${count()} rainy months` }],
  });
  stage.handle({
    at: () => [LEFT + (month + 0.5) * STEP, BASE - TALL - 2], way: 'sideways', to: (x) => setMonth((x - LEFT) / STEP - 0.5),
    axes: [{ label: 'The month', min: 0, max: 11, step: 1, get: () => month, set: setMonth, say: (m) => `${MONTHS[m]}, belt ${words(Math.round(BELT[place][m]))}` }],
  });
  stage.choice({ label: 'Where on the Earth', options: ['Over the Pacific', 'South Asia'], get: () => place, set: (k) => { place = k; } });
  const solve = (p, t, m) => () => { [place, town, month] = [p, t, m]; stage.update(); };
  return {
    checks: { wet: () => !stage.held && place === 0 && count() === 12, dry: () => !stage.held && count() === 0 && Math.abs(town) >= 24, monsoon: () => !stage.held && place === 1 && town >= 15 && count() >= 2 && count() <= 5 && Math.abs(BELT[1][month] - town) <= 3 },
    solve: { wet: solve(0, 5, 2), dry: solve(0, 28, 2), monsoon: solve(1, 19, 6) },
  };
});
