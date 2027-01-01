// The power of light along a cable, in dBm: a straight way down. A finger pulls the receiver away until too little arrives, and puts an amplifier where it helps.
visual('engineering-physics-link-budget', (stage) => {
  const LIGHT = [['850 nm', 2.5], ['1310 nm', 0.35], ['1550 nm', 0.2]], PLUG = 0.5, NEED = -28, MOST = 5, BOOST = 20;
  let light = 0, far = 4, amp = 0, place = 40; // km

  const perKm = () => LIGHT[light][1], placed = () => amp === 1 && place < far, used = () => placed() && light === 2; // erbium works near 1550 nm only
  /** The level in dBm, [x] km behind the sender, and after the amplifier if there is one before it. The plug at the far end comes off last. */
  const before = (x) => -PLUG - perKm() * x, level = (x) => before(x) + (used() && x >= place ? BOOST : 0);
  const end = () => level(far) - PLUG;
  const strong = () => used() && level(place) > MOST, weak = () => used() && before(place) < NEED;
  const fine = () => end() >= NEED && !strong() && !weak();

  const W = 360, H = 296, FAR = 160, FROM = 10, TO = -50;
  const svg = stage.svg(W, H, 'The level of the light in dBm against the distance in km, with the least the receiver needs');
  const plot = stage.plot({ svg, x: [0, FAR], y: [TO, FROM], box: [40, 12, W - 12, H - 30], xStep: 40, yStep: 10, xName: '', ySay: (v) => say(v), numbers: true });
  const { X, Y } = plot;
  svg.add('text', { x: 47, y: 26 }, 'dBm');
  svg.add('text', { x: W - 12, y: H - 36, class: 'end' }, 'km');
  plot.inside.add('rect', { x: X(0), y: Y(NEED), width: X(FAR) - X(0), height: Y(TO) - Y(NEED), class: 'c area plain', style: 'fill-opacity:.16' });
  plot.inside.add('line', { x1: X(0), x2: X(FAR), y1: Y(NEED), y2: Y(NEED), class: 'c bold dashed' });
  const least = svg.add('text', { x: X(0) + 7, y: Y(NEED) + 18, class: 'c strong' }, `too weak: under ${say(NEED)}`);
  const top = plot.inside.add('line', { x1: X(0), x2: X(FAR), y1: Y(MOST), y2: Y(MOST), class: 'f dashed' }), most = svg.add('text', { x: X(FAR), y: Y(MOST) - 5, class: 'end' }, `amplifier: at most +${MOST}`);
  const line = plot.inside.add('path', { class: 'b heavy' });
  const booster = svg.add('path', { class: 'e dot' }), ring = svg.add('circle', { r: 17, class: 'e halo' });
  const grip = svg.add('circle', { r: 9, class: 'b grip' }), halo = svg.add('circle', { r: 15, class: 'b halo' });
  // Far down the line leaves the picture, but the receiver can still be held.
  const here = () => [X(far), limit(Y(end()), 20, H - 36)], there = () => [X(place), limit(Y(before(place) + (used() ? BOOST / 2 : 0)), 20, H - 36)];
  let second;
  stage.drawn(() => {
    const up = used() ? `L${X(place)} ${Y(before(place))}V${Y(before(place) + BOOST)}` : '';
    svg.set(line, { d: `M${X(0)} ${Y(0)}V${Y(-PLUG)}${up}L${X(far)} ${Y(level(far))}V${Y(end())}` });
    for (const e of [top, most, booster, ring]) svg.show(e, amp === 1);
    const [x, y] = here(), [u, v] = there();
    for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y });
    svg.set(booster, { d: `M${u - 9} ${v + 8}L${u} ${v - 10}L${u + 9} ${v + 8}Z` });
    svg.set(ring, { cx: u, cy: v });
    svg.show(least, true);
    second?.show(amp === 1);
  });
  /** A power in watts from dBm, in words: 0 dBm is 1 mW. */
  const watts = (dbm) => { const mw = 10 ** (dbm / 10), [v, u] = mw >= 1 ? [mw, 'mW'] : mw >= 1e-3 ? [mw * 1e3, 'µW'] : mw >= 1e-6 ? [mw * 1e6, 'nW'] : [mw * 1e9, 'pW']; return v < 0.01 ? 'nearly nothing' : `${Number(v.toPrecision(2))} ${u}`; };
  stage.numbers(() => `[b:receiver] at ${far} km | gets ${say(end(), 1)} dBm ≈ ${watts(end())} | ${strong() ? '**amplifier: too much light**' : weak() ? '**amplifier: too little light**' : placed() && !used() ? '**the amplifier needs 1550 nm**' : end() < NEED ? '**too weak**' : '**enough**'}`);
  const put = (v) => { far = limit(Math.round(v), amp ? 30 : 1, FAR); if (amp) place = Math.min(place, far - 28); };
  const hang = (v) => { place = limit(Math.round(v), 2, far - 28); };
  stage.handle({
    at: here, to: (x) => put(plot.xAt(x)), way: 'sideways',
    axes: [{ label: 'How far the receiver is', min: 1, max: FAR, step: 1, get: () => far, set: put, say: (v) => `${v} km` }],
  });
  second = stage.handle({
    at: there, to: (x) => hang(plot.xAt(x)), way: 'sideways',
    axes: [{ label: 'Where the amplifier is', min: 2, max: FAR - 28, step: 1, get: () => place, set: hang, say: (v) => `${v} km` }],
  });
  stage.choice({ label: 'Wavelength', options: LIGHT.map(([l]) => l), get: () => light, set: (i) => { light = i; } });
  stage.choice({ label: 'Amplifier', options: ['No amplifier', 'One amplifier'], get: () => amp, set: (i) => { amp = i; put(far); } });
  stage.draw();
  const solve = (l, km, a, at) => () => { [light, amp] = [l, a]; put(km); if (a) hang(at); stage.update(); };
  return {
    checks: { short: () => !stage.held && light === 0 && far === 10, fifty: () => far === 50 && fine(), long: () => far >= 150 && fine() },
    solve: { short: solve(0, 10, 0), fifty: solve(1, 50, 0), long: solve(2, 150, 1, 90) },
    film: {
      long: async (film) => { await film.set(2, 2); await film.set(0, 150); await film.set(3, 1); await film.set(1, 90); },
    },
  };
});
