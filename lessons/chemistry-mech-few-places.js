// Enzymes at work, a row for each: it waits for a molecule, then it is busy for a fixed time. A finger moves the amount of substrate along the curve, and the
// waiting gets shorter, but not the work.
visual('chemistry-mech-few-places', (stage) => {
  // One turnover takes 1/10 s of work. At an amount of 2 (the Michaelis constant chosen here) the mean wait is as long as the work.
  const WORK = 0.1, KM = 2, MOST = 20, ROWS = 4;
  let amount = 1, count = 2;
  const busy = (s = amount) => s / (KM + s), speed = (s = amount) => count / WORK * busy(s);
  /** Waits by chance, the same each time the lesson is opened, with a mean of 1. Each batch of 8 has one from each eighth of the chances. */
  let seed = 7;
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waits = Array.from({ length: ROWS }, () => Array.from({ length: 6 }, () => Array.from({ length: 8 }, (_, i) => [-Math.log(1 - (i + 0.5) / 8), luck()]).sort((p, q) => p[1] - q[1]).map((w) => w[0])).flat());
  const W = 360, H = 318, LEFT = 24, RIGHT = 340, X = (t) => LEFT + t * (RIGHT - LEFT), ROW = 24;
  const svg = stage.svg(W, H, 'A row for each enzyme with the times in which it works, and the speed of all against the amount of substrate');
  svg.add('text', { x: LEFT, y: 14 }, 'one second in the life of each enzyme');
  const rows = svg.group();
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 42], box: [44, 148, 340, 284], xStep: 5, yStep: 10 });
  svg.add('text', { x: 340, y: 316, class: 'end' }, 'amount of substrate'); svg.add('text', { x: 52, y: 146 }, 'molecules per second');
  const top = plot.curve(() => count / WORK, 'f dashed'), curve = plot.curve(speed, 'a bold');
  const down = svg.add('path', { class: 'e dashed', style: 'fill:none' }), halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  function draw() {
    rows.clear();
    for (let r = 0; r < count; r++) {
      const y = 24 + r * ROW;
      rows.add('rect', { x: LEFT, y, width: RIGHT - LEFT, height: 18, rx: 3, class: 'f', style: 'fill:none' });
      // The row begins in the middle of its work or its wait, each row at another place.
      let t = -WORK * (0.25 + 0.2 * r);
      for (const w of waits[r]) {
        t += w * WORK * KM / amount;
        const a = limit(t, 0, 1), b = limit(t + WORK, 0, 1);
        if (b > a) rows.add('rect', { x: X(a) + 0.5, y, width: Math.max(0.5, X(b) - X(a) - 1), height: 18, rx: 3, class: 'b area bold' });
        t += WORK;
        if (t > 1) break;
      }
    }
    top.redo(() => count / WORK); curve.redo(speed);
    const x = plot.X(amount), y = plot.Y(speed());
    svg.set(down, { d: `M${x} ${y}V${plot.Y(0)}` });
    svg.set(halo, { cx: x, cy: y }); svg.set(grip, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `amount **${say(amount, 1)}** | busy [b:${say(busy() * 100, 0)}%] of the time | speed **${say(speed(), 1)}** per second`);
  // A finger finds the Michaelis constant more easily: near it, it goes there.
  const pull = (s) => { amount = limit(snap(s, 0.5), 0.5, MOST); };
  stage.handle({ at: () => [plot.X(amount), plot.Y(speed())], way: 'sideways', to: (x) => { const v = plot.xAt(x); pull(Math.abs(v - KM) < 0.6 ? KM : v); }, axes: [{ label: 'Amount of substrate', min: 0.5, max: MOST, step: 0.5, get: () => amount, set: pull, say: (v) => say(v, 1) }] });
  stage.stepper({ label: 'Enzymes', color: 'b', min: 1, max: ROWS, get: () => count, set: (v) => { count = v; } });
  const go = (s, n) => () => { amount = s; count = n; stage.update(); };
  return {
    checks: { half: () => !stage.held && amount === KM, full: () => !stage.held && busy() >= 0.9, more: () => !stage.held && speed() >= 25 },
    solve: { half: go(2, 2), full: go(18, 2), more: go(18, 3) },
  };
});
