// Adding two numbers of 8 bits. In each place a switch decides where the carry comes from: from the digits themselves or from the place before.
// Under it a bar shows when each digit of the sum is ready: a staircase if the carry has to run, and level if all carries are worked out at once.
visual('engineering-logic-carry', (stage) => {
  const KINDS = [[0, 0], [1, 0], [1, 1]]; // no carry, pass it on, make one
  let kinds = [2, 1, 1, 0, 1, 2, 0, 1], ahead = 0, now = 99; // from the place worth 1. now: in gate delays
  /** For each place: the carry that comes in, when it is known, the digit of the sum, and when that is ready. All in gate delays. */
  function add() {
    let carry = 0, known = 0;
    return kinds.map((k) => {
      const [a, b] = KINDS[k], come = carry, when = known, sum = (a + b + come) % 2, ready = Math.max(when, 1) + 1;
      carry = a + b + come > 1 ? 1 : 0;
      known = ahead ? 3 : k === 1 ? Math.max(when, 1) + 2 : 3;
      return { a, b, come, when, sum, ready, out: carry, known };
    });
  }
  const slowest = () => Math.max(...add().map((p) => p.ready));

  const W = 360, H = 318, X = (k) => 332 - k * 42, ROW = 120, FOOT = 304, TICK = 5;
  const svg = stage.svg(W, H, 'Eight places of two numbers, a switch for the carry in each, the sum, and a bar for the time it takes');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group();
  kinds.forEach((_, k) => {
    const key = svg.add('rect', { x: X(k) - 20, y: 14, width: 40, height: 62, rx: 8, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Digits worth ${2 ** k}`, style: 'pointer-events:all;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(k); stage.update(); } });
  });
  function turn(k) { kinds[k] = (kinds[k] + 1) % 3; again(); }
  stage.tap((x, y) => { const k = Math.round((332 - x) / 42); if (k >= 0 && k < 8 && y < 168) { turn(k); stage.update(); } });
  const run = stage.motion((s) => { now += s * 6; if (now > slowest() + 0.5) { now = 99; run.rest(); } draw(); }, { go: false });
  function again() { if (!stage.calm) { now = 0; run.go(); } }

  function draw() {
    shapes.clear();
    const all = add(), write = (x, y, t, c = 'middle', style = '') => shapes.add('text', { x, y, class: c, style }, t);
    all.forEach((p, k) => {
      const x = X(k), here = now >= p.when, out = now >= p.known, kind = kinds[k], ready = now >= p.ready;
      write(x, 10, 2 ** k, 'middle', 'font-size:11px');
      shapes.add('rect', { x: x - 18, y: 16, width: 36, height: 58, rx: 8, class: 'grid', style: 'fill:var(--line);fill-opacity:.35' });
      write(x, 39, p.a, 'middle a strong', 'font-size:18px');
      write(x, 66, p.b, 'middle a strong', 'font-size:18px');
      // The switch: its arm leads the outgoing carry to the incoming one, to a 1 or to a 0.
      const lit = out && p.out, color = lit ? 'c' : 'f';
      if (!ahead) {
        shapes.add('path', { d: `M${x + 21} ${ROW}H${x + 12}`, class: here && p.come ? 'c heavy' : 'f' });
        shapes.add('path', { d: `M${x - 21} ${ROW}H${x - 10}L${kind === 1 ? `${x + 12} ${ROW}` : `${x + 6} ${kind ? ROW - 20 : ROW + 20}`}`, class: `${color} ${lit ? 'heavy' : 'bold'}`, style: out ? '' : 'stroke-opacity:.35' });
        shapes.add('circle', { cx: x - 10, cy: ROW, r: 3, class: `${color} solid` });
        if (kind !== 1) write(x + 12, kind ? ROW - 20 : ROW + 29, kind ? 1 : 0, `strong ${kind ? 'c' : ''}`, 'font-size:13px');
      } else {
        // Each place sends its digits to one block, and gets its carry back from there.
        shapes.add('path', { d: `M${x - 8} 74V98`, class: 'a' });
        shapes.add('path', { d: `M${x + 8} 136V154`, class: here && p.come ? 'c heavy' : 'f' });
      }
      shapes.add('circle', { cx: x, cy: 168, r: 13, class: ready && p.sum ? 'd solid' : 'd bold', style: ready ? '' : 'stroke-opacity:.35' });
      if (ready) write(x, 173, p.sum, `middle strong ${p.sum ? 'on' : 'd'}`);
      const t = Math.min(now, p.ready);
      shapes.add('rect', { x: x - 13, y: FOOT - t * TICK, width: 26, height: t * TICK, rx: 3, class: 'b area' });
      if (ready) write(x, FOOT - p.ready * TICK - 5, p.ready, 'middle b strong');
    });
    if (ahead) {
      shapes.add('rect', { x: 16, y: 98, width: 336, height: 38, rx: 12, class: 'e bold', style: 'fill:var(--card)' });
      write(184, 122, 'all carries at once', 'middle e strong');
    }
    shapes.add('path', { d: `M16 ${FOOT}H352`, class: 'axis' });
    write(16, 318, 'when each digit is ready, in gate delays', '', 'font-size:12px');
  }
  stage.drawn(draw);
  const value = (i) => kinds.reduce((n, k, p) => n + KINDS[k][i] * 2 ** p, 0);
  stage.numbers(() => `[a:${value(0)} + ${value(1)}] = [d:${value(0) + value(1)}] | slowest digit: [b:${slowest()}]`);
  stage.choice({ label: 'How the carries are made', options: ['Ripple', 'Look-ahead'], get: () => ahead, set: (i) => { ahead = i; again(); } });
  const LONG = [2, 1, 1, 1, 1, 1, 1, 1], long = () => kinds.every((k, i) => k === LONG[i]);
  const solve = (a, list) => () => { [ahead, kinds] = [a, [...list]]; again(); stage.update(); }, CUT = [2, 1, 1, 1, 2, 1, 1, 1], tap = (film, k) => film.tap(X(k), 46);
  return {
    checks: { run: () => !ahead && long(), ahead: () => ahead === 1 && long(), cut: () => !ahead && slowest() <= 10 && kinds.filter((k, i) => k !== LONG[i]).length === 1 },
    solve: { run: solve(0, LONG), ahead: solve(1, LONG), cut: solve(0, CUT) },
    film: {
      run: async (film) => { for (const k of [3, 5, 5, 6]) await tap(film, k); await film.wait(2.2); },
      cut: async (film) => { await film.set(0, 0); await tap(film, 4); await film.wait(1.2); },
    },
  };
});
