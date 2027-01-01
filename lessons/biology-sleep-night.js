// A night, stage by stage. A finger pulls a mark along the night of a sleep laboratory. At the mark the drawing shows what the instruments show: the brain waves,
// the eyes, the muscles of the chin. The shape of the night (deep sleep early, long REM late) is the usual one from such recordings.
visual('biology-sleep-night', (stage) => {
  const W = 360, H = 300;
  // A night of 8 hours as it is usually drawn: each piece is a stage and its minutes. 0 awake, 1 light (N1), 2 (N2), 3 deep (N3), 4 REM.
  const NIGHT = [[0, 5], [1, 7], [2, 25], [3, 40], [2, 10], [4, 8], [1, 3], [2, 30], [3, 30], [2, 12], [4, 18], [2, 35], [3, 12], [2, 18], [4, 25], [0, 3], [1, 3], [2, 45], [3, 5], [4, 32], [2, 40], [0, 4], [2, 20], [4, 35], [2, 15]];
  const MINUTES = NIGHT.reduce((s, [, m]) => s + m, 0);
  const NAMES = ['awake', 'light sleep (N1)', 'N2', 'deep sleep (N3)', 'REM'];
  const ROW = [0, 2, 3, 4, 1]; // which row each stage is drawn in: awake, REM, N1, N2, N3 from the top, as in a sleep laboratory
  let at = 12; // minutes after falling asleep

  const pieces = NIGHT.reduce((list, [s, m]) => [...list, { s, from: list.length ? list[list.length - 1].to : 0, to: (list.length ? list[list.length - 1].to : 0) + m }], []);
  const stageAt = (m) => pieces.find((p) => m < p.to) ?? pieces[pieces.length - 1];
  const minutesOf = (s) => pieces.filter((p) => p.s === s).reduce((t, p) => t + p.to - p.from, 0);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'The stages of a night as a line, with the brain waves, the eyes and the muscles at one moment');
  const ink = 'fill:var(--text)';
  const X = (m) => 52 + m / MINUTES * 292, TOP = 178, STEP = 19, Y = (s) => TOP + ROW[s] * STEP;
  // What the instruments show at the mark.
  const BOX = { x: 14, y: 22, width: 332, height: 140 };
  svg.add('rect', { ...BOX, rx: 12, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  const rows = [['brain', 72], ['eyes', 104], ['chin', 140]];
  for (const [name, y] of rows) svg.add('text', { x: 24, y: y + 4, style: ink }, name);
  const wave = svg.add('path', { class: 'a bold' }), eyes = svg.group(), chin = svg.add('path', { class: 'd' });
  const title = svg.add('text', { x: 180, y: 42, class: 'strong middle', style: ink });
  const says = svg.add('text', { x: 336, y: 42, class: 'end' });
  for (const [s, name] of [[0, 'awake'], [1, 'N1'], [2, 'N2'], [3, 'N3']]) svg.add('text', { x: 46, y: Y(s) + 4, class: 'end' }, name);
  svg.add('text', { x: 46, y: Y(4) + 4, class: 'c end' }, 'REM');
  const line = svg.add('path', { class: 'f bold', style: 'stroke:var(--text)' }), reds = svg.add('path', { class: 'c heavy' });
  for (let h = 0; h <= 8; h++) { svg.add('path', { d: `M${X(h * 60)} ${Y(3) + 10}v5`, class: 'f' }); svg.add('text', { x: X(h * 60), y: Y(3) + 30, class: 'middle' }, String(h)); }
  svg.add('text', { x: X(MINUTES / 2), y: Y(3) + 46, class: 'middle' }, 'hours after falling asleep');
  const mark = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  /** The brain waves of a stage: slow and tall in deep sleep, quick and small awake and in REM. */
  function waves(s) {
    const [hz, tall] = [[11, 7], [6, 7], [7, 9], [1.6, 20], [13, 6]][s];
    let d = '';
    for (let k = 0; k <= 160; k++) {
      const x = 74 + k / 160 * 252, t = k / 160 * 2.2;
      let v = Math.sin(t * hz * TAU) * tall;
      if (s === 2 && t > 0.9 && t < 1.25) v = Math.sin(t * 13 * TAU) * 13; // a spindle
      if (s === 2 && t > 1.5 && t < 1.7) v = -Math.sin((t - 1.5) / 0.2 * TAU) * 18; // a K complex
      if (s === 4) v += Math.sin(t * 5.3 * TAU) * 3;
      d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(72 - v).toFixed(1)}`;
    }
    return d;
  }
  function draw() {
    const p = stageAt(at), s = p.s;
    svg.set(wave, { d: waves(s), class: s === 4 ? 'c bold' : s === 0 ? 'f bold' : 'a bold' });
    eyes.clear();
    const moving = s === 4 || s === 0, look = moving ? Math.sin(at * 1.7) * 5 : 0;
    for (const x of [150, 182]) {
      eyes.add('ellipse', { cx: x, cy: 104, rx: 13, ry: moving ? 8 : 2.6, class: 'f', style: 'fill:var(--card)' });
      if (moving) eyes.add('circle', { cx: x + look, cy: 104, r: 4.5, style: 'fill:var(--text)' });
    }
    eyes.add('text', { x: 206, y: 108 }, moving ? (s === 4 ? 'quick movements' : 'open, looking') : 'still, closed');
    let d = '';
    const loud = [1, 0.6, 0.5, 0.45, 0.06][s];
    for (let k = 0; k <= 190; k++) { const x = 74 + k / 190 * 252; d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(140 - Math.sin(k * 2.1) * 9 * loud * (0.6 + 0.4 * Math.sin(k / 7))).toFixed(1)}`; }
    svg.set(chin, { d, class: s === 4 ? 'c' : 'd' });
    svg.set(title, {}, NAMES[s]);
    svg.set(says, { class: s === 4 ? 'c end' : 'end' }, s === 4 ? 'muscles switched off' : s === 3 ? 'hard to wake' : s === 0 ? '' : 'muscles working');
    let path = '', red = '';
    for (const q of pieces) { const y = Y(q.s), add = `M${X(q.from)} ${y}H${X(q.to)}`; if (q.s === 4) red += add; else path += add; path += `M${X(q.to)} ${y}V${Y(stageAt(Math.min(q.to, MINUTES - 1)).s)}`; }
    svg.set(line, { d: path });
    svg.set(reds, { d: red });
    svg.set(mark, { d: `M${X(at)} ${TOP - 12}V${Y(3) + 8}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(at), cy: Y(s) });
  }
  stage.drawn(draw);
  const clock = (m) => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min`;
  stage.numbers(() => `At **${clock(at)}**: **${NAMES[stageAt(at).s]}** | deep sleep in the night: **${minutesOf(3)} min**, REM: **${minutesOf(4)} min**`);
  const put = (v) => { at = limit(Math.round(v), 0, MINUTES - 1); };
  stage.handle({ at: () => [X(at), Y(stageAt(at).s)], way: 'sideways', to: (x) => put((x - X(0)) / 292 * MINUTES), axes: [{ label: 'Time in the night', min: 0, max: MINUTES - 1, step: 5, get: () => at, set: put, say: clock }] });
  const longest = pieces.filter((p) => p.s === 4).reduce((best, p) => (p.to - p.from > best.to - best.from ? p : best));
  const first = pieces.find((p) => p.s === 3);
  const go = (p) => () => { at = Math.round((p.from + p.to) / 2); stage.update(); };
  const inside = (p) => at >= p.from && at < p.to;
  return {
    checks: { deep: () => !stage.held && inside(first), rem: () => !stage.held && stageAt(at).s === 4 && at < 210, last: () => !stage.held && inside(longest) },
    solve: { deep: go(first), rem: go(pieces.find((p) => p.s === 4)), last: go(longest) },
  };
});
