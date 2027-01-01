// A signal is wound around a middle, as many turns a second as the finger says. Where the winding fits a wave in it, all lies to one side, and the average is an arrow.
visual('engineering-spectrum-wind', (stage) => {
  const LONG = 2, LOW = 0.5, HIGH = 6.5, STEP = 0.05, NOTCH = 0.1; // seconds; turns a second: for the curve, and for the finger
  let f = 1.5;

  // ---- The numbers ----
  const signal = (t) => Math.cos(TAU * 3 * t) + 0.5 * Math.sin(TAU * 5 * t);
  /** Twice the average of the wound signal: to the right, and up. The middle of each of 400 short pieces stands for the piece. */
  const mean = (turns) => {
    let x = 0, y = 0;
    for (let k = 0; k < 400; k++) { const t = (k + 0.5) / 400 * LONG, u = signal(t), a = TAU * turns * t; x += u * Math.cos(a); y -= u * Math.sin(a); }
    return [x / 200, y / 200];
  };
  const size = (turns) => Math.hypot(...mean(turns));
  // What has been tried already, in steps, stays drawn below.
  const COUNT = Math.round((HIGH - LOW) / STEP), strengths = Array.from({ length: COUNT + 1 }, (_, k) => size(LOW + k * STEP));
  const place = (v) => Math.round((v - LOW) / STEP), tried = new Set([place(f)]);

  const svg = stage.svg(360, 326, 'Above a signal over two seconds. In the middle the same signal, wound around a point. Below, the length of the arrow for each frequency');
  const time = stage.plot({ svg, x: [0, LONG], y: [-1.5, 1.5], box: [20, 6, 346, 62], xStep: 0.5, yStep: 5, grid: false, numbers: false });
  const laps = time.inside.add('path', { class: 'b' });
  time.curve(signal, 'a bold');
  for (const v of [0, 0.5, 1, 1.5, 2]) svg.add('text', { x: time.X(v), y: 78, class: 'middle' }, v === 2 ? '2 s' : v);
  const CX = 180, CY = 156, R = 44;
  svg.add('path', { d: `M${CX - 72} ${CY}H${CX + 72}M${CX} ${CY - 68}V${CY + 68}`, class: 'grid' });
  const wound = svg.add('path', { class: 'a' }), arrow = svg.arrow('e heavy'), hub = svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'e solid' });
  const freq = stage.plot({ svg, x: [0, 7], y: [0, 1.08], box: [30, 244, 346, 304], xStep: 1, yStep: 1, xSay: (v) => (v === 7 ? '7 Hz' : v) });
  const found = freq.inside.add('path', { class: 'e bold' }), line = svg.add('path', { class: 'b bold' });
  const grips = [svg.add('circle', { r: 14, cy: 240, class: 'b halo' }), svg.add('circle', { r: 8, cy: 240, class: 'b grip' })];

  stage.drawn(() => {
    let marks = '', d = '', curve = '', before = false;
    for (let n = 0; n / f <= LONG + 1e-9; n++) marks += `M${round(time.X(n / f), 1)} 6V62`;
    svg.set(laps, { d: marks, style: 'stroke-opacity:.55' });
    for (let k = 0; k <= 800; k++) { const t = k / 800 * LONG, u = signal(t) * R, a = TAU * f * t; d += `${k ? 'L' : 'M'}${(CX + u * Math.cos(a)).toFixed(1)} ${(CY + u * Math.sin(a)).toFixed(1)}`; }
    svg.set(wound, { d });
    const [x, y] = mean(f);
    arrow.to(CX, CY, CX + x * R, CY - y * R);
    for (let k = 0; k <= COUNT; k++) {
      const on = tried.has(k);
      if (on) curve += `${before ? 'L' : 'M'}${round(freq.X(LOW + k * STEP), 1)} ${round(freq.Y(strengths[k]), 1)}`;
      before = on;
    }
    svg.set(found, { d: curve });
    svg.set(line, { d: `M${round(freq.X(f), 1)} 240V304` });
    for (const g of grips) svg.set(g, { cx: freq.X(f) });
  });
  stage.numbers(() => `[b:Turns] a second: ${say(f)} | [e:arrow] ${is(size(f))}`);
  const set = (v) => {
    const next = snap(limit(v, LOW, HIGH), NOTCH), [a, b] = [place(f), place(next)].sort((p, q) => p - q);
    for (let k = a; k <= b; k++) tried.add(k);
    f = next;
  };
  stage.handle({ at: () => [freq.X(f), 240], way: 'sideways', to: (x) => set(freq.xAt(x)), axes: [{ label: 'Turns a second', min: LOW, max: HIGH, step: NOTCH, get: () => f, set, say: (v) => say(v) }] });
  const go = (v) => () => { set(v); stage.update(); }, near = (v) => !stage.held && Math.abs(f - v) < STEP;
  return {
    checks: { first: () => near(3), second: () => near(5), none: () => !stage.held && f > 3 && f < 5 && size(f) < 0.03 },
    solve: { first: go(3), second: go(5), none: go(4) },
    test: { size },
  };
});
