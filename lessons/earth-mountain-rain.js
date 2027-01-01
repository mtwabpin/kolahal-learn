// Damp air blows over a mountain. The finger pulls the top up and down. The air's temperature, its vapor and its rain are calculated in steps of 10 m, as in a textbook:
// what turns into drops falls as rain on the way up, and no heat comes from outside.
visual('earth-mountain-rain', (stage) => {
  const W = 360, H = 318, GROUND = 250, KM = 46, MID = 176, T0 = 20; // KM: units for 1 km of height
  let high = 0.6, dew = 12; // the mountain in km; the dew point of the air at its foot, in °C
  const most = (t, p) => { const e = 6.112 * Math.exp(17.67 * t / (t + 243.5)); return 0.622 * e / (p - e); }; // kg of vapor for each kg of dry air
  /** What becomes of the air: [height in km, temperature] on the way up, where its cloud begins, its rain in g for each kg, and how warm and damp it comes down. */
  let known = '', result = null;
  const air = () => { const key = `${high} ${dew}`; if (key !== known) [known, result] = [key, rise()]; return result; };
  function rise() {
    let t = T0, p = 1000, base = null;
    const w0 = most(dew, p), way = [[0, t]];
    let w = w0;
    for (let z = 0; z < high - 1e-9; z += 0.01) {
      const k = t + 273.15, damp = w >= most(t, p) - 1e-9;
      if (damp && base === null) base = z;
      // °C for each km: 9.8 when dry, less when water condenses, as that gives off heat
      const fall = damp ? 9.8 * (1 + 2.5e6 * w / (287 * k)) / (1 + 2.5e6 ** 2 * w * 0.622 / (1005 * 287 * k * k)) : 9.8;
      t -= fall * 0.01;
      p -= p * 9.81 * 10 / (287 * k);
      w = Math.min(w, most(t, p));
      way.push([z + 0.01, t]);
    }
    const end = t + 9.8 * high;
    return { way, top: t, base, rain: (w0 - w) * 1000, end, humid: w / most(end, 1000), before: w0 / most(T0, 1000) };
  }
  const shape = (x) => Math.exp(-(((x - MID) / 62) ** 2)), ground = (x) => GROUND - high * KM * shape(x);

  const svg = stage.svg(W, H, 'A mountain from the side. Damp wind comes from the sea on the left, goes over the top and comes down on the right');
  svg.add('rect', { x: 0, y: 0, width: W, height: GROUND, rx: 8, class: 'a area plain', style: 'fill-opacity:.1' });
  for (const km of [1, 2, 3, 4]) { svg.add('path', { d: `M30 ${GROUND - km * KM}H${W}`, class: 'grid' }); svg.add('text', { x: 4, y: GROUND - km * KM + 4, style: 'fill:var(--muted)' }, `${km} km`); }
  const winds = [0, 1, 2].map(() => ({ line: svg.add('path', { style: 'stroke:var(--muted);stroke-width:2;stroke-dasharray:10 9;stroke-linecap:round' }), tip: svg.arrow('f bold') }));
  const cloud = svg.add('path', { style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5;stroke-linejoin:round' }), drops = svg.add('path', { class: 'a', style: 'stroke-width:2;stroke-linecap:round' });
  const rock = svg.add('path', { style: 'fill:var(--card);stroke:none' }), body = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.45' }), wet = svg.add('path', { class: 'd', style: 'stroke-width:6' }), dry = svg.add('path', { class: 'b', style: 'stroke-width:6' });
  svg.add('rect', { x: 0, y: GROUND, width: 52, height: 12, class: 'a area plain', style: 'fill-opacity:.6' });
  svg.add('text', { x: 6, y: GROUND + 28, class: 'a' }, 'sea');
  const trees = svg.add('path', { class: 'd solid plain' });
  const marks = [[74, 'middle a'], [MID, 'middle'], [314, 'middle c']].map(([x, c]) => svg.add('text', { x, class: `${c} strong`, style: c === 'middle' ? 'fill:var(--text)' : '' }));
  const under = [[74, 'before'], [314, 'after']].map(([x, t]) => svg.add('text', { x, y: GROUND + 46, class: 'middle', style: 'fill:var(--text)' }, t));
  const wetness = [[74], [314]].map(([x]) => svg.add('text', { x, y: GROUND + 63, class: 'middle', style: 'fill:var(--text)' }));
  const halo = svg.add('circle', { cx: MID, r: 15, class: 'e halo' }), grip = svg.add('circle', { cx: MID, r: 9, class: 'e grip' });

  let run = 0;
  const line = (from, to, lift) => { let d = ''; for (let x = from; x <= to; x += 6) d += `${d ? 'L' : 'M'}${x} ${round(Math.max(8, ground(x) - lift * (1 - 0.3 * shape(x) * high / 4)), 1)}`; return d; };
  function draw() {
    const a = air(), peak = ground(MID);
    winds.forEach(({ line: l, tip }, k) => {
      const lift = 20 + k * 16, y = (x) => ground(x) - lift;
      svg.set(l, { d: line(38, 338, lift), 'stroke-dashoffset': -run });
      tip.to(330, y(330), 352, y(352));
    });
    svg.set(rock, { d: `${line(0, 360, 0)}V${GROUND + 12}H0Z` });
    svg.set(body, { d: `${line(0, 360, 0)}V${GROUND + 12}H0Z` });
    svg.set(wet, { d: line(52, MID, 0) });
    svg.set(dry, { d: line(MID, 360, 0), style: `stroke-width:6;stroke:var(--${a.rain > 0.1 ? 'warn' : 'good'})` });
    // The cloud covers the slope from the height where it begins to the top.
    const has = a.rain > 0.05;
    for (const e of [cloud, drops]) svg.show(e, has);
    if (has) {
      let x0 = 60;
      while (x0 < MID && high * shape(x0) < a.base) x0 += 2;
      const n = Math.max(2, Math.round((MID + 14 - x0) / 17)), step = (MID + 14 - x0) / n, yAt = (x) => GROUND - Math.max(a.base, high * shape(Math.min(x, MID))) * KM - 20;
      let d = `M${round(x0, 1)} ${round(yAt(x0), 1)}`;
      for (let k = 1; k <= n; k++) { const x = x0 + k * step; d += `A${round(step * 0.66, 1)} ${round(step * 0.66, 1)} 0 0 1 ${round(x, 1)} ${round(yAt(x) - (k < n ? 12 : 0), 1)}`; }
      svg.set(cloud, { d: `${d}Q${MID + 4} ${round(peak - 2, 1)} ${MID - 4} ${round(peak, 1)}L${round(x0, 1)} ${round(ground(x0), 1)}Z` });
      let r = '';
      const many = Math.round(limit(a.rain * 4, 3, 26));
      for (let k = 0; k < many; k++) { const x = x0 + 4 + (MID - x0 - 8) * ((k * 0.618) % 1), y = ground(x); r += `M${round(x, 1)} ${round(y - 20 + (k * 7 + run) % 14, 1)}l-2 7`; }
      svg.set(drops, { d: r });
    }
    const t = Math.round(limit(1 + a.rain * 1.3, 0, 6));
    let f = '';
    for (let k = 0; k < t; k++) { const x = 60 + k * 11, y = ground(x) + 1; f += `M${x - 6} ${round(y, 1)}l6 -20l6 20Z`; }
    svg.set(trees, { d: f });
    svg.set(marks[0], { y: GROUND + 29 }, `${T0} °C`);
    svg.set(marks[1], { y: Math.min(peak + 34, GROUND + 29) }, `${say(a.top, 0)} °C`);
    svg.set(marks[2], { y: GROUND + 29 }, `${say(a.end, 0)} °C`);
    svg.set(wetness[0], {}, `${Math.round(a.before * 100)}% humid`);
    svg.set(wetness[1], {}, `${Math.round(a.humid * 100)}% humid`);
    for (const e of [halo, grip]) svg.set(e, { cy: peak });
  }
  stage.drawn(draw);
  stage.motion((s) => { run = (run + s * 26) % 2660; draw(); });
  stage.numbers(() => { const a = air(); return `Top **${say(high, 1)} km** | ${a.base === null || a.rain <= 0.05 ? 'no cloud' : `cloud from ${say(a.base, 1)} km`} | [a:rain] ${say(a.rain, 1)} g from each kg of air`; });
  const put = (v) => { high = snap(limit(v, 0.2, 4), 0.1); };
  stage.handle({
    at: () => [MID, GROUND - high * KM], way: 'upright', to: (x, y) => put((GROUND - y) / KM),
    axes: [{ label: 'How high the mountain is', min: 0.2, max: 4, step: 0.1, get: () => high, set: put, say: (v) => `${say(v, 1)} km, the air comes down with ${say(air().end, 0)} degrees` }],
  });
  stage.slider({ label: 'Dew point of the air', color: 'a', min: -10, max: 18, step: 1, get: () => dew, set: (v) => { dew = v; }, say: (v) => `${say(v)} °C` });
  const solve = (h, d) => () => { [high, dew] = [h, d]; stage.update(); };
  return {
    checks: { cloud: () => !stage.held && air().rain >= 0.3, warm: () => !stage.held && air().end >= T0 + 5, dry: () => !stage.held && high >= 2 && air().rain <= 0.05 },
    solve: { cloud: solve(1.5, 12), warm: solve(2.5, 12), dry: solve(2.5, -10) },
  };
});
