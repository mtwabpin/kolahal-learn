// The Bode plot of a loop, and above it what it says: the wave that is sent around and the one that comes back after the minus. The finger pulls the frequency.
visual('engineering-stability-strips', (stage) => {
  // L(iw) = K / (iw (iw + 1) (iw + 2)), w in 1/s. Steps of w are a 20th of a doubling, so that 1, the root of 2 and 2 are met.
  const at = (k) => 2 ** (k / 20), FROM = -60, TO = 66;
  let place = -40, gain = 1, sliding = false;
  const size = (w, k = gain) => k / (w * Math.hypot(w, 1) * Math.hypot(w, 2)), turn = (w) => -90 - (Math.atan(w) + Math.atan(w / 2)) * 360 / TAU;

  const W = 360, H = 328, svg = stage.svg(W, H, 'A wave that is sent and the wave that comes back, and below two strips: how large it comes back, and how far it is turned, for each frequency');
  const waves = stage.plot({ svg, x: [0, 2], y: [-2.1, 2.1], box: [44, 22, 350, 100], xStep: 0.5, yStep: 3, numbers: false });
  svg.add('text', { x: 44, y: 14, class: 'a' }, 'sent');
  svg.add('text', { x: 82, y: 14, class: 'e' }, 'comes back');
  const match = svg.add('text', { x: 350, y: 14, class: 'end strong' });
  const sent = waves.curve((t) => Math.sin(t * TAU), 'a bold'), back = waves.curve(() => 0, 'e bold');
  // Both strips have the logarithm of w on their level axis.
  const strip = (y, box) => stage.plot({ svg, x: [-1, 1], y, box, xStep: 1, yStep: y[1] - y[0], numbers: false }), large = strip([-2.6, 1.6], [44, 118, 350, 208]), turned = strip([-280, -80], [44, 220, 350, 304]);
  for (const [v, t] of [[1, '×10'], [0, '×1'], [-1, '×0.1'], [-2, '×0.01']]) { svg.add('text', { x: 40, y: large.Y(v) + 4, class: 'end' }, t); svg.add('path', { d: `M44 ${large.Y(v)}H350`, class: v ? 'grid' : 'd dashed' }); }
  for (const v of [-90, -180, -270]) { svg.add('text', { x: 40, y: turned.Y(v) + 4, class: 'end' }, `${say(v)}°`); svg.add('path', { d: `M44 ${turned.Y(v)}H350`, class: v === -180 ? 'd dashed' : 'grid' }); }
  [[0.1, 'start'], [1, 'middle'], [10, 'end']].forEach(([w, a]) => svg.add('text', { x: large.X(Math.log10(w)), y: 322, style: `text-anchor:${a}` }, w === 10 ? '10 per s' : w));
  const mag = large.curve(() => 0, 'b bold');
  turned.curve((x) => turn(10 ** x), 'c bold');
  const line = svg.add('path', { class: 'f dashed' }), low = svg.add('circle', { r: 6, class: 'c dot' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const spot = () => [large.X(Math.log10(at(place))), limit(large.Y(Math.log10(size(at(place)))), large.top, large.bottom)];

  stage.drawn(() => {
    const w = at(place), m = size(w), p = turn(w), [x, y] = spot();
    // The comparison takes the returned signal away from the wanted one: that minus is half a turn.
    back.redo((t) => -m * Math.sin(t * TAU + p * TAU / 360));
    mag.redo((v) => Math.log10(size(10 ** v)));
    svg.set(line, { d: `M${round(x, 1)} ${large.top}V${turned.bottom}` });
    svg.set(low, { cx: x, cy: turned.Y(p) });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const same = Math.abs(p + 180) < 2, equal = Math.abs(m - 1) < 0.04;
    svg.set(match, {}, same && equal ? 'the same wave' : same ? 'in step' : equal ? 'as large' : '');
  });
  stage.numbers(() => `ω ${is(at(place))} per s | [b:size] ×${say(size(at(place)))} | [c:turned] ${say(turn(at(place)), 0)}°`);
  const set = (v) => { place = limit(Math.round(v), FROM, TO); };
  stage.handle({ at: spot, way: 'sideways', to: (x) => set(Math.log2(10 ** large.xAt(x)) * 20), axes: [{ label: 'Frequency of the wave', min: FROM, max: TO, step: 1, get: () => place, set, say: (k) => `${say(at(k))} per second` }] });
  stage.slider({ label: 'Gain K', color: 'b', min: 0.5, max: 10, step: 0.5, get: () => gain, set: (v) => { gain = v; }, say: (v) => say(v, 1) });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const still = () => !stage.held && !sliding, step = () => Math.abs(turn(at(place)) + 180) < 2, solve = (k, g) => () => { place = k; gain = g; stage.update(); };
  return {
    checks: { step: () => still() && step(), same: () => still() && step() && gain === 6, large: () => still() && gain === 1 && Math.abs(size(at(place)) - 1) < 0.045 },
    solve: { step: solve(10, 1), same: solve(10, 6), large: solve(-23, 1) },
  };
});
