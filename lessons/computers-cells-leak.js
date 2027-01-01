// Four cells that leak, each at its own speed. A finger pulls the time between two refreshes: a cell that has fallen below half by then is read as 0, and its bit is lost.
visual('computers-cells-leak', (stage) => {
  // HALF: after how many milliseconds a cell has lost half of its charge, at the cooler temperature. Invented. At the hotter one it takes half as long.
  const HALF = [90, 210, 380, 900], MOST = 256, LEAST = 16, STEP = 4;
  let every = 32, hot = 0;
  const half = (i) => HALF[i] / (hot ? 2 : 1), left = (i, ms) => 2 ** (-ms / half(i)), holds = (i) => left(i, every) > 0.5, kept = () => HALF.filter((_, i) => holds(i)).length;

  const W = 360, H = 320, LEFT = 54, RIGHT = 346, TOP = 22, TALL = 62, HIGH = 46, X = (ms) => LEFT + ms / MOST * (RIGHT - LEFT), FOOT = (i) => TOP + i * TALL + HIGH + 8, BAR = 288;
  const svg = stage.svg(W, H, 'The charge of four memory cells over 256 milliseconds, with a refresh again and again'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: LEFT, y: 14, style: 'stroke:none;fill:var(--text)' }, 'charge of four cells, each holds a 1');
    HALF.forEach((_, i) => {
      const y = FOOT(i), at = (ms, v) => `${round(X(ms), 1)} ${round(y - v * HIGH, 1)}`, ok = holds(i);
      shapes.add('path', { d: `M${LEFT} ${y}H${RIGHT}`, class: 'axis' });
      let d = `M${at(0, 1)}`, lost = null;
      for (let from = 0; from < MOST && lost === null; from += every) {
        const to = Math.min(MOST, from + every), n = Math.max(2, Math.ceil((to - from) / 8));
        for (let k = 1; k <= n; k++) { const ms = (to - from) * k / n; d += `L${at(from + ms, left(i, ms))}`; }
        if (from + every > MOST) break;
        if (ok) d += `L${at(to, 1)}`; else { d += `L${at(to, 0)}`; lost = to; }
      }
      const end = lost ?? MOST;
      shapes.add('path', { d: `${d}L${at(end, 0)}L${at(0, 0)}Z`, class: `${ok ? 'd' : 'c'} area plain` });
      shapes.add('path', { d, class: `${ok ? 'd' : 'c'} bold`, style: 'fill:none;stroke-linejoin:round' });
      if (lost !== null && lost < MOST) shapes.add('path', { d: `M${at(lost, 0)}H${RIGHT}`, class: 'c heavy' });
      shapes.add('path', { d: `M${LEFT} ${y - HIGH / 2}H${RIGHT}`, class: 'f dashed' });
      shapes.add('text', { x: LEFT - 8, y: y - 26, class: `end strong ${ok ? 'd' : 'c'}` }, `cell ${i + 1}`);
      shapes.add('text', { x: LEFT - 8, y: y - 9, class: `end ${ok ? 'd' : 'c'}` }, ok ? '1' : 'lost');
    });
    for (let ms = every; ms <= MOST; ms += every) shapes.add('path', { d: `M${X(ms)} ${TOP}V${ms === every ? BAR : FOOT(3)}`, class: `e ${ms === every ? 'bold' : ''}`, style: ms === every ? '' : 'stroke-opacity:.45' });
    shapes.add('path', { d: `M${LEFT} ${BAR}H${RIGHT}`, class: 'axis' });
    shapes.add('path', { d: `M${LEFT} ${BAR}H${X(every)}`, class: 'e heavy' });
    shapes.add('circle', { cx: X(every), cy: BAR, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(every), cy: BAR, r: 8, class: 'e grip' });
    shapes.add('text', { x: LEFT, y: 317 }, '0');
    shapes.add('text', { x: RIGHT, y: 317, class: 'end' }, '256 ms');
    shapes.add('text', { x: limit(X(every), LEFT + 50, RIGHT - 88), y: 317, class: 'middle strong e' }, `${every} ms`);
  });
  const set = (v) => { every = limit(snap(v, STEP), LEAST, MOST); };
  stage.handle({ at: () => [X(every), BAR], to: (x) => set((x - LEFT) / (RIGHT - LEFT) * MOST), way: 'sideways', axes: [{ label: 'Milliseconds between two refreshes', min: LEAST, max: MOST, step: STEP, get: () => every, set }] });
  stage.numbers(() => `a refresh every [e:${every} ms] | ${kept()} of 4 bits are kept`);
  stage.choice({ label: 'Temperature', options: ['Cool', '10 °C warmer'], get: () => hot, set: (i) => { hot = i; } });
  const go = (h, v) => () => { [hot, every] = [h, v]; stage.update(); }, free = () => !stage.held;
  return {
    checks: { lose: () => free() && !hot && kept() === 3, longest: () => free() && !hot && kept() === 4 && every >= 80, warm: () => free() && hot === 1 && kept() === 4 && every >= 36 },
    solve: { lose: go(0, 128), longest: go(0, 88), warm: go(1, 44) },
  };
});
