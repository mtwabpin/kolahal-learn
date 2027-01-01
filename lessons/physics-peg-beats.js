// Beats: a peg tunes string B against string A. One second of both together swells and fades, and a window shows why.
visual('physics-peg-beats', (stage) => {
  const A = 440, REACH = 6, WINDOW = 0.01; // Hz, Hz up and down, seconds
  let b = 444, at = 0.2; // Hz, and the place in the second that the window shows
  const apart = () => Math.abs(b - A), loud = (t) => Math.abs(Math.cos(Math.PI * (b - A) * t));

  const W = 360, H = 302, L = 12, R = 348, X = (t) => L + t * (R - L), MID = 140, TALL = 32, KNOB = 192, LOW = 260, WAVE = 24, PX = 52, PY = 52, ARM = 32, CORNER = ARM * Math.SQRT1_2;
  const svg = stage.svg(W, H, 'A peg that tunes a string. Below it one second of two tones together, louder and quieter, and a window with both waves');
  svg.add('path', { d: `M${PX - CORNER} ${PY + CORNER}A${ARM} ${ARM} 0 1 1 ${PX + CORNER} ${PY + CORNER}`, class: 'grid', style: 'stroke-width:6' });
  const arm = svg.add('line', { x1: PX, y1: PY, class: 'b heavy' });
  svg.add('circle', { cx: PX, cy: PY, r: 11, class: 'b solid' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  svg.add('text', { x: 112, y: 42, class: 'a strong' }, `A: ${A} Hz`);
  const name = svg.add('text', { x: 112, y: 68, class: 'b strong' }), count = svg.add('text', { x: R, y: 55, class: 'e strong end' });
  const body = svg.add('path', { class: 'e area' }), hatch = svg.add('path', { class: 'e', style: 'stroke-opacity:.55' });
  svg.add('text', { x: L, y: KNOB + 5 }, '0 s');
  svg.add('text', { x: R, y: KNOB + 5, class: 'end' }, '1 s');
  // The window, with lines from the moment that it shows.
  const fan = svg.add('path', { class: 'c dashed' }), mark = svg.add('line', { y1: MID - TALL - 6, y2: KNOB, class: 'c bold' });
  svg.add('rect', { x: L, y: LOW - 36, width: R - L, height: 76, rx: 8, class: 'c' });
  const waves = ['a', 'b'].map((c) => svg.add('path', { class: `${c} bold` }));
  svg.add('text', { x: R - 8, y: LOW + 36, class: 'end' }, '0.01 s');
  const look = [svg.add('circle', { cy: KNOB, r: 14, class: 'c halo' }), svg.add('circle', { cy: KNOB, r: 8, class: 'c grip' })];
  const place = () => { const a = (b - A) / REACH * 135 * Math.PI / 180; return [PX + ARM * Math.sin(a), PY - ARM * Math.cos(a)]; };
  /** A wave in the window, in smooth pieces. */
  function path(f, late) {
    const n = 36, step = WINDOW / n, x = (t) => round(L + t / WINDOW * (R - L), 1), y = (t) => LOW - WAVE * Math.cos(TAU * f * t + late), lean = (t) => WAVE * TAU * f * Math.sin(TAU * f * t + late) * step / 3;
    let d = `M${L} ${round(y(0), 1)}`;
    for (let k = 0; k < n; k++) { const t = k * step, u = t + step; d += `C${x(t + step / 3)} ${round(y(t) + lean(t), 1)} ${x(u - step / 3)} ${round(y(u) - lean(u), 1)} ${x(u)} ${round(y(u), 1)}`; }
    return d;
  }
  function draw() {
    const [x, y] = place();
    svg.set(arm, { x2: x, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(name, {}, `B: ${say(b)} Hz`);
    svg.set(count, {}, b === A ? 'no beats' : `${say(apart())} ${apart() === 1 ? 'beat' : 'beats'} a second`);
    let up = '', down = '', lines = '';
    for (let k = 0; k <= 168; k++) {
      const h = TALL * loud(k / 168), px = round(X(k / 168), 1), [high, low] = [round(MID - h, 1), round(MID + h, 1)];
      up += `${k ? 'L' : 'M'}${px} ${high}`;
      down = `L${px} ${low}${down}`;
      if (k % 2) lines += `M${px} ${high}V${low}`;
    }
    svg.set(body, { d: `${up}${down}Z` });
    svg.set(hatch, { d: lines });
    svg.set(mark, { x1: X(at), x2: X(at) });
    svg.set(fan, { d: `M${round(X(at), 1)} ${KNOB + 14}L${L + 8} ${LOW - 36}M${round(X(at), 1)} ${KNOB + 14}L${R - 8} ${LOW - 36}` });
    svg.set(waves[0], { d: path(A, 0) });
    svg.set(waves[1], { d: path(b, TAU * (b - A) * at) });
    for (const e of look) svg.set(e, { cx: X(at) });
  }
  stage.drawn(draw);
  stage.numbers(() => `At the [c:red line]: **${loud(at) > 0.9 ? 'loud, in step' : loud(at) < 0.2 ? 'quiet, out of step' : 'in between'}**`);
  const tune = (v) => { b = snap(limit(v, A - REACH, A + REACH), 1); }, go = (t) => { at = snap(limit(t, 0.1, 0.9), 0.005); };
  stage.handle({
    at: place,
    to: (x, y) => { const v = A + Math.atan2(x - PX, PY - y) * 180 / Math.PI / 135 * REACH; if (Math.abs(v - b) < REACH) tune(v); }, // not across the gap at the bottom
    axes: [{ label: 'Frequency of string B', min: A - REACH, max: A + REACH, step: 1, get: () => b, set: tune, say: (v) => `${v} hertz` }],
  });
  stage.handle({
    at: () => [X(at), KNOB], way: 'sideways', to: (x) => go((x - L) / (R - L)),
    axes: [{ label: 'The moment that the window shows', min: 0.1, max: 0.9, step: 0.005, get: () => at, set: go, say: (v) => `${say(v, 3)} seconds` }],
  });
  const set = (f, t) => () => { [b, at] = [f, t]; stage.update(); };
  return {
    checks: { quiet: () => b !== A && loud(at) < 0.2, two: () => b === 442, below: () => b === 438, tuned: () => b === 440 },
    solve: { quiet: set(444, 0.375), two: set(442, 0.375), below: set(438, 0.375), tuned: set(440, 0.375) },
  };
});
