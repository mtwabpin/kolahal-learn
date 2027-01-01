// A closed box at the end of a cable. A finger pulls a probe along the cable and sees how far the voltage swings at each place. The ripple tells what is in the box.
visual('engineering-cable-probe', (stage) => {
  const WAVE = 200, LONG = 300, COMES = 10, ECHO = [0.5, -0.5, 0]; // cm, cm, V, and the reflection of each box: 150 Ω, 50/3 Ω, 50 Ω
  let box = 0, away = 75, phase = 0.7; // the probe's distance from the box, in cm
  const seen = ECHO.map(() => new Set());
  seen[0].add(away);
  /** How far the voltage swings at a distance from the box, in V. */
  const swing = (d, g = ECHO[box]) => COMES * Math.sqrt(1 + g * g + 2 * g * Math.cos(2 * TAU * d / WAVE));

  const W = 360, H = 302, X = (d) => 318 - d * 0.95, MID = 122, PX = 6, svg = stage.svg(W, H, 'The voltage along a cable with a closed box at its end, and a probe that measures how far it swings');
  const LEFT = X(LONG), END = X(0);
  for (const v of [-15, -10, -5, 5, 10, 15]) { svg.add('path', { d: `M${LEFT} ${MID - v * PX}H${END}`, class: 'grid' }); if (v > 0) svg.add('text', { x: LEFT - 5, y: MID - v * PX + 5, class: 'end' }, v); }
  svg.add('path', { d: `M${LEFT} ${MID}H${END}`, class: 'axis' });
  svg.add('text', { x: LEFT - 5, y: 14, class: 'end' }, 'V');
  const wave = svg.add('path', { class: 'f bold', style: 'fill:none' }), trace = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-linecap:round' });
  const range = svg.add('path', { class: 'b heavy' }), tips = [0, 1].map(() => svg.add('circle', { r: 5, class: 'b solid' }));
  const CY = 252;
  svg.add('path', { d: `M6 ${CY - 9}H${END}M6 ${CY + 9}H${END}`, class: 'f heavy' });
  svg.add('path', { d: `M6 ${CY}H${END}`, class: 'b bold' });
  svg.add('rect', { x: END, y: CY - 20, width: 40, height: 40, rx: 6, class: 'e area bold' });
  const name = svg.add('text', { x: END + 25, y: CY + 5, class: 'middle strong' });
  const needle = svg.add('path', { class: 'b bold' }), halo = svg.add('circle', { cy: CY, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'b grip' });
  const from = svg.add('text', { y: 292, class: 'middle' });
  function runs() {
    const g = ECHO[box];
    svg.set(wave, { d: Array.from({ length: 101 }, (_, i) => { const d = LONG * (1 - i / 100), k = TAU * d / WAVE; return `${i ? 'L' : 'M'}${round(X(d), 1)} ${round(MID - PX * COMES * (Math.cos(phase + k) + g * Math.cos(phase - k)), 1)}`; }).join('') });
  }
  stage.drawn(() => {
    const x = X(away), a = swing(away) * PX;
    runs();
    svg.set(trace, { d: [...seen[box]].map((d) => { const s = swing(d) * PX; return `M${round(X(d), 1)} ${round(MID - s, 1)}h.01M${round(X(d), 1)} ${round(MID + s, 1)}h.01`; }).join('') });
    svg.set(range, { d: `M${x} ${MID - a}V${MID + a}` });
    tips.forEach((t, i) => svg.set(t, { cx: x, cy: MID + (i ? a : -a) }));
    svg.set(needle, { d: `M${x} ${CY - 8}V${MID + a}` });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(name, {}, 'ABC'[box]);
    svg.set(from, { x: limit(x, 74, 286) }, `${away} cm from the box`);
  });
  stage.motion((s) => { phase = (phase + s * 2.2) % TAU; runs(); });
  stage.numbers(() => `[b:swing at the probe] ±\u00a0${say(swing(away), 1)} V`);
  const set = (d) => {
    const to = limit(snap(d, 5), 0, LONG);
    // A fast finger jumps over places. They count as measured too.
    for (let q = Math.min(away, to); q <= Math.max(away, to); q += 5) seen[box].add(q);
    away = to;
  };
  stage.handle({ at: () => [X(away), CY], to: (x) => set((318 - x) / 0.95), way: 'sideways', axes: [{ label: 'Distance of the probe from the box', min: 0, max: LONG, step: 5, get: () => away, set, say: (v) => `${v} cm` }] });
  stage.choice({ label: 'Which box', options: ['Box A', 'Box B', 'Box C'], get: () => box, set: (i) => { box = i; seen[box].add(away); } });
  const on = (k, v) => !stage.held && box === k && Math.abs(swing(away) - v) < 0.01, wide = () => Math.max(...seen[2]) - Math.min(...seen[2]) >= 50;
  const solve = (k, d) => () => { box = k; seen[box].add(away); set(d); stage.update(); };
  return {
    checks: { most: () => on(0, 15), least: () => on(0, 5), other: () => !stage.held && box === 1 && away === 0, even: () => !stage.held && box === 2 && wide() },
    solve: { most: solve(0, 100), least: solve(0, 150), other: solve(1, 0), even: solve(2, 120) },
  };
});
