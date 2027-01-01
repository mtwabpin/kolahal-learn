// How long to wait for an answer before a piece is sent again. A finger moves the wait, and how long the answers take. Measured follows RFC 6298.
visual('computers-sending-when-again', (stage) => {
  const N = 34, CHANGE = 12, LOST = [8, 30], TOP_MS = 800, NEAR = 100;
  let wait = 420, far = NEAR, measured = false; // far: how long the answers take from piece CHANGE on
  // How much each answer differs from the usual time, from −1 to 1: made once by a generator with a fixed start, so that it is the same each time.
  const SHAKE = (() => { let s = 7; return Array.from({ length: N }, () => { s = (s * 16807) % 2147483647; return s / 2147483647 * 2 - 1; }); })();
  const takes = (i) => { const usual = i < CHANGE ? NEAR : far; return usual * (1 + 0.2 * SHAKE[i]); };
  /** What happens to each piece: { lost, time, limit, twice }. One piece at a time, so each is one measurement. */
  function run(byMeasure = measured, fixed = wait) {
    let srtt = null, vary = 0, rto = byMeasure ? 400 : fixed;
    return Array.from({ length: N }, (_, i) => {
      const lost = LOST.includes(i), time = takes(i), limit_ = rto, again = lost || time > limit_;
      if (byMeasure) {
        // The answer to a piece that was sent twice isn't measured (Karn), and the wait doubles until one fits again.
        if (again) rto *= 2;
        else {
          if (srtt === null) [srtt, vary] = [time, time / 2];
          else { vary = 0.75 * vary + 0.25 * Math.abs(srtt - time); srtt = 0.875 * srtt + 0.125 * time; }
          rto = srtt + 4 * vary;
        }
      }
      return { lost, time, limit: limit_, twice: !lost && again };
    });
  }
  const needless = () => run().filter((p) => p.twice).length;
  const slowest = () => Math.max(...Array.from({ length: N }, (_, i) => i).filter((i) => !LOST.includes(i)).map(takes));

  const W = 360, H = 300;
  const svg = stage.svg(W, H, 'The time until the answer for thirty-four pieces, and how long the sender waits before it sends a piece again');
  const axes = stage.plot({ svg, x: [0, N], y: [0, TOP_MS], box: [38, 28, 352, 268], xStep: 5, yStep: 200 });
  const { X, Y } = axes, shapes = svg.group(), A = 26, B = 2.5;
  svg.add('text', { x: 352, y: 298, class: 'end' }, 'pieces, one after another');
  svg.add('text', { x: 10, y: 16 }, 'ms until the answer (invented times)');
  const atA = () => [X(A), Y(far)], atB = () => [X(B), Y(wait)];
  function draw() {
    shapes.clear();
    const all = run();
    let d = '';
    all.forEach((p, i) => { const y = Y(Math.min(p.limit, TOP_MS)); d += `${i ? 'L' : 'M'}${X(i)} ${round(y, 1)}L${X(i + 1)} ${round(y, 1)}`; });
    all.forEach((p, i) => {
      const x = X(i + 0.5);
      if (p.lost) {
        const y = Y(Math.min(p.limit, TOP_MS));
        shapes.add('line', { x1: x, x2: x, y1: Y(0) - 8, y2: y, class: 'c heavy', style: 'stroke-width:6;stroke-linecap:butt;stroke-opacity:.75' });
        shapes.add('path', { d: `M${x - 6} ${Y(0) - 6}l12 12m0 -12l-12 12`, class: 'c bold' });
      } else if (p.twice) {
        // Sent twice: two dots.
        for (const k of [-4, 4]) shapes.add('circle', { cx: x + k * 0.9, cy: Y(Math.min(p.time, TOP_MS)) + k, r: 4.5, class: 'c dot', style: 'stroke-width:1' });
      } else shapes.add('circle', { cx: x, cy: Y(Math.min(p.time, TOP_MS)), r: 4.5, class: 'a dot', style: 'stroke-width:1' });
    });
    shapes.add('path', { d, class: 'b bold' });
    shapes.add('line', { x1: X(CHANGE), x2: X(N), y1: Y(far), y2: Y(far), class: 'a dashed' });
    const grips = measured ? [[atA(), 'a']] : [[atA(), 'a'], [atB(), 'b']];
    for (const [[cx, cy], c] of grips) { shapes.add('circle', { cx, cy, r: 14, class: `${c} halo` }); shapes.add('circle', { cx, cy, r: 8, class: `${c} grip` }); }
  }
  stage.drawn(draw);
  const setWait = (v) => { wait = limit(snap(v, 10), 40, 700); }, setFar = (v) => { far = limit(snap(v, 10), 60, 420); };
  const hold = stage.handle({ at: atB, way: 'upright', to: (x, y) => setWait(axes.yAt(y)), axes: [{ label: 'How long the sender waits, in ms', min: 40, max: 700, step: 10, get: () => wait, set: setWait, say: (v) => `${v} ms` }] });
  stage.handle({ at: atA, way: 'upright', to: (x, y) => setFar(axes.yAt(y)), axes: [{ label: 'How long the later answers take, in ms', min: 60, max: 420, step: 10, get: () => far, set: setFar, say: (v) => `about ${v} ms` }] });
  stage.choice({ label: 'The wait', options: ['Fixed wait', 'Measured wait'], get: () => (measured ? 1 : 0), set: (v) => { measured = v === 1; hold.show(!measured); } });
  stage.numbers(() => {
    const all = run(), idle = all.filter((p) => p.lost).map((p) => `${Math.round(p.limit)}`);
    return `Sent twice for nothing: **${needless()}** | [c:lost] ones noticed after **${idle[0]}** and **${idle[1]}** ms`;
  });
  const put = (w, f, m) => () => { [wait, far, measured] = [w, f, m]; hold.show(!m); stage.update(); };
  return {
    checks: {
      low: () => !stage.held && !measured && !needless() && wait - slowest() < 40,
      moved: () => !stage.held && !measured && far >= 300 && needless() >= 10,
      learn: () => !stage.held && measured && far >= 300,
    },
    solve: { low: put(130, NEAR, false), moved: put(130, 320, false), learn: put(130, 320, true) },
  };
});
