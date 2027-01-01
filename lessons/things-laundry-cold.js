// A wet towel on a line. Water leaves it all the time, also from ice, and water from the air comes back. How fast it dries is the difference of the two,
// worked out from the vapor pressure of water and ice and from the balance of heat at the towel, which cools itself by drying.
visual('things-laundry-cold', (stage) => {
  const WET = 300; // grams of water to begin with for each square meter of a side: a thick towel after the spin
  const overWater = (t) => 611.2 * Math.exp(17.62 * t / (243.12 + t)), overIce = (t) => 611.2 * Math.exp(22.46 * t / (272.62 + t)); // Pa, by Magnus
  const grams = (p, t) => p * 1000 / (461.5 * (t + 273.15)), skin = (t) => grams(t < 0 ? overIce(t) : overWater(t), t);
  let temp = 15, damp = 80, wind = 1, shift = 0.35;
  function dry() {
    const air = damp / 100 * grams(overWater(temp), temp), h = 6 + 4 * wind, move = h / (1.25 * 1005 * 0.9); // W for m² and °C, and m/s for the vapor beside it
    let lo = -60, hi = 60;
    for (let k = 0; k < 50; k++) { const t = (lo + hi) / 2; if (h * (temp - t) > (t < 0 ? 2834 : 2480) * move * (skin(t) - air)) lo = t; else hi = t; }
    const gives = skin(lo), rate = move * (gives - air); // grams in a second from a square meter
    return { cloth: lo, gives, air, rate, hours: rate > 1e-4 ? WET / rate / 3600 : Infinity };
  }
  let d = dry();
  const W = 360, H = 284, svg = stage.svg(W, H, 'A wet towel on a line, drops of water that leave it and come back, a thermometer and an arrow for the wind');
  // The thermometer.
  const TX = 30, LOW = -15, HIGH = 30, tY = (v) => 232 - (v - LOW) / (HIGH - LOW) * 176;
  svg.add('path', { d: `M${TX - 7} 50A7 7 0 0 1 ${TX + 7} 50V238A13 13 0 1 1 ${TX - 7} 238Z`, class: 'f bold' });
  svg.add('circle', { cx: TX, cy: 249, r: 8, class: 'c solid' });
  const red = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const v of [-10, 0, 10, 20]) { svg.add('path', { d: `M${TX + 8} ${tY(v)}h6`, class: 'f' }); svg.add('text', { x: TX + 17, y: tY(v) + 5 }, v ? `${say(v)}°` : '0 °C'); }
  const halo = svg.add('circle', { cx: TX, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 8, class: 'c grip' });
  // The line and the towel.
  svg.add('path', { d: 'M82 62Q220 72 354 58', class: 'f bold' });
  const LX = 100, RX = 196, towel = svg.add('path', { class: 'e area bold' }), stripe = svg.add('path', { class: 'e heavy' });
  for (const x of [LX + 12, RX - 12]) svg.add('path', { d: `M${x - 3} 56h6v17h-6z`, class: 'b solid' });
  const ice = [[116, 110], [150, 96], [180, 126], [126, 160], [166, 172], [140, 214], [184, 216]].map(([x, y]) => svg.add('path', { d: [0, 60, 120].map((a) => { const r = a * Math.PI / 180, [u, v] = [8 * Math.cos(r), 8 * Math.sin(r)]; return `M${round(x - u, 1)} ${round(y - v, 1)}L${round(x + u, 1)} ${round(y + v, 1)}`; }).join(''), class: 'a bold' }));
  const drops = [[118, 120], [158, 108], [178, 150], [130, 176], [160, 200], [112, 222], [184, 226]].map(([x, y]) => svg.add('path', { d: `M${x} ${y - 8}C${x + 7} ${y + 1} ${x + 5} ${y + 7} ${x} ${y + 7}S${x - 7} ${y + 1} ${x} ${y - 8}Z`, class: 'a area' }));
  const state = svg.add('text', { x: (LX + RX) / 2, y: 274, class: 'a middle' });
  // Water in the air, and the way out and back.
  const MANY = 46, mist = Array.from({ length: MANY }, (_, k) => svg.add('circle', { r: 2.6, class: 'a solid', style: 'stroke:none;fill-opacity:.55', cx: 216 + (k * 61.8) % 136, cy: 84 + (k * 38.2 * 1.7) % 172 }));
  const leave = Array.from({ length: 14 }, () => svg.add('circle', { r: 4, class: 'a solid' })), back = Array.from({ length: 14 }, () => svg.add('circle', { r: 4, class: 'd solid' }));
  svg.add('text', { x: 352, y: 274, class: 'end' }, 'water in the air');
  const gust = svg.arrow('b heavy'), WX = 150, per = 17, windHalo = svg.add('circle', { cy: 24, r: 14, class: 'b halo' }), windGrip = svg.add('circle', { cy: 24, r: 8, class: 'b grip' });
  svg.add('text', { x: WX - 12, y: 29, class: 'b end' }, 'wind');
  const wX = () => WX + 14 + wind * per;

  function draw() {
    svg.set(red, { d: `M${TX} 246V${round(tY(temp), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(temp) });
    const frozen = d.cloth < 0, sway = frozen ? 0 : 3 + wind * 1.2, a = Math.sin(shift * 12) * sway;
    svg.set(towel, { d: `M${LX} 66V${frozen ? 250 : 246}${frozen ? `H${RX}` : `Q${LX + 24} ${round(254 + a, 1)} ${LX + 48} ${round(248 - a * 0.4, 1)}T${RX} ${round(248 + a * 0.3, 1)}`}V68Z` });
    svg.set(stripe, { d: frozen ? `M${LX + 4} 234H${RX - 4}` : `M${LX + 4} 231Q${LX + 24} ${round(238 + a, 1)} ${LX + 48} ${round(233 - a * 0.4, 1)}T${RX - 4} ${round(233 + a * 0.3, 1)}` });
    for (const e of ice) svg.show(e, frozen);
    for (const e of drops) svg.show(e, !frozen);
    svg.set(state, {}, frozen ? 'frozen stiff' : 'wet');
    mist.forEach((e, k) => svg.show(e, k < d.air * 1.9));
    // What leaves and what comes back, each as many as the vapor at the towel and in the air.
    const most = 17, pair = [[leave, d.gives, 1], [back, d.air, -1]];
    for (const [list, v, way] of pair) list.forEach((e, k) => {
      const on = k < limit(v / most, 0.06, 1) * list.length, p = (shift * (1 + k % 3 * 0.2) + k * 0.382) % 1, q = way > 0 ? p : 1 - p;
      svg.show(e, on && v > 0.05);
      svg.set(e, { cx: RX + 4 + q * 60, cy: 92 + (k * 47 + (way > 0 ? 0 : 19)) % 148 - (way > 0 ? q * 10 : 0), style: `fill-opacity:${round(way > 0 ? 1 - p * 0.7 : 0.3 + p * 0.7, 2)};stroke:none` });
    });
    gust.show(wind > 0.2);
    if (wind > 0.2) gust.to(WX, 24, wX() - 12, 24, 12);
    for (const e of [windHalo, windGrip]) svg.set(e, { cx: wX() });
  }
  stage.motion((s) => { shift = (shift + s * 0.22) % 100; draw(); }, { held: false });
  stage.drawn(draw);
  const time = () => (d.hours > 100 ? (d.rate < -2e-4 ? '**gets wetter**' : '**doesn\'t dry**') : `this towel is dry in about **${d.hours < 10 ? say(d.hours, d.hours < 3 ? 1 : 0) : say(d.hours, 0)} h**`);
  stage.numbers(() => `[a:Leaving] **${say(d.gives, 1)}** | [d:coming back] **${say(d.air, 1)}** | ${time()}`);
  const change = (f) => (v) => { f(v); d = dry(); };
  const setT = change((v) => { temp = limit(Math.round(v), LOW, HIGH); }), setW = change((v) => { wind = limit(Math.round(v * 2) / 2, 0, 10); }), setD = change((v) => { damp = v; });
  stage.handle({ at: () => [TX, tY(temp)], way: 'upright', to: (x, y) => setT(LOW + (232 - y) / 176 * (HIGH - LOW)), axes: [{ label: 'The air\'s temperature', min: LOW, max: HIGH, step: 1, get: () => temp, set: setT, say: (v) => `${say(v)} °C` }] });
  stage.handle({ at: () => [wX(), 24], way: 'sideways', to: (x) => setW((x - WX - 14) / per), axes: [{ label: 'The wind', min: 0, max: 10, step: 0.5, get: () => wind, set: setW, say: (v) => `${say(v, 1)} m/s` }] });
  stage.slider({ label: 'Humidity of the air', color: 'd', min: 20, max: 100, step: 5, get: () => damp, set: setD, say: (v) => `${say(v)}%` });
  const set = (t, h, w) => () => { setT(t); setD(h); setW(w); stage.update(); };
  return {
    checks: { frost: () => temp <= -5 && d.cloth < 0 && d.rate > 1e-4 && d.hours < 100, fog: () => temp >= 18 && damp === 100, fast: () => temp <= -5 && d.hours <= 5 },
    solve: { frost: set(-5, 80, 1), fog: set(20, 100, 1), fast: set(-5, 50, 6) },
    film: { fast: async (f) => { await f.set(0, -5); await f.wait(0.3); await f.set(2, 50); await f.set(1, 6); await f.wait(0.6); } },
  };
});
