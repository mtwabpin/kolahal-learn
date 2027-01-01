// Powers of a matrix: 100 bikes at two stations, a row for each day. A finger pulls the line between them on day 0, and all later days follow:
// the distance from the steady share is multiplied by the second eigenvalue each day.
visual('engineering-math-eigen-shares', (stage) => {
  const W = 360, H = 300, LEFT = 48, ONE = 3, DAYS = 6, TOP = 26, ROW = 38, TALL = 26;
  // What part of each station's bikes is at the other one a day later. The eigenvalues are 1 and 1 - away - back.
  const RULES = [{ away: 0.2, back: 0.3 }, { away: 0.9, back: 0.6 }];
  let which = 0, start = 24;
  let known = false; // whether the steady share was found once: from then on it is drawn

  // ---- The numbers ----
  const steady = (r = RULES[which]) => 100 * r.back / (r.away + r.back);
  const factor = (r = RULES[which]) => round(1 - r.away - r.back, 6);
  const next = (n, r = RULES[which]) => n - r.away * n + r.back * (100 - n);
  const days = () => { const out = [start]; for (let d = 0; d < DAYS; d++) out.push(next(out.at(-1))); return out; };
  const put = (n, near) => { start = Math.abs(n - steady()) < near ? steady() : limit(round(n), 0, 100); };

  // ---- The drawing ----
  const X = (n) => LEFT + n * ONE, Y = (d) => TOP + d * ROW;
  const svg = stage.svg(W, H, 'Seven rows, one for each day. Each is split into the bikes at the station North and those at South');
  svg.add('text', { x: LEFT + 2, y: 16, class: 'a strong' }, 'North');
  svg.add('text', { x: LEFT + 100 * ONE - 2, y: 16, class: 'b strong end' }, 'South');
  const rows = Array.from({ length: DAYS + 1 }, (_, d) => {
    svg.add('text', { x: 2, y: Y(d) + 18 }, d ? `day ${d}` : 'start');
    const bar = (c) => svg.add('rect', { y: Y(d), height: TALL, rx: 3, class: `${c} solid plain`, style: 'fill-opacity:.45' });
    return { north: bar('a'), south: bar('b') };
  });
  const line = svg.add('path', { d: `M${X(50)} ${TOP - 6}V${Y(DAYS) + TALL + 4}`, class: 'd bold dashed' });
  const gaps = rows.map(() => svg.add('path', { class: 'c heavy' }));
  const texts = rows.map((_, d) => ['', 'end'].map((c, i) => svg.add('text', { x: i ? X(100) - 6 : X(0) + 6, y: Y(d) + 18, class: `strong ${c}` })));
  const walk = svg.add('path', { class: 'f' });
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
  function draw() {
    const all = days(), s = steady();
    if (!stage.held && Math.abs(start - s) < 1e-6) known = true;
    svg.show(line, known);
    svg.set(line, { d: `M${X(s)} ${TOP - 6}V${Y(DAYS) + TALL + 4}` });
    all.forEach((n, d) => {
      svg.set(rows[d].north, { x: X(0), width: n * ONE });
      svg.set(rows[d].south, { x: X(n), width: (100 - n) * ONE });
      // How far this day is from the steady share.
      svg.set(gaps[d], { d: `M${X(s)} ${Y(d) + TALL / 2}H${X(n)}` });
      svg.show(gaps[d], known && Math.abs(n - s) > 0.5);
      [n, 100 - n].forEach((v, i) => { svg.set(texts[d][i], {}, say(v, v % 1 ? 1 : 0)); svg.show(texts[d][i], v >= (d ? 14 : 18)); });
    });
    svg.set(walk, { d: all.map((n, d) => `${d ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(d)}V${Y(d) + TALL}`).join('') });
    for (const e of [grip, halo]) svg.set(e, { cx: X(start), cy: Y(0) + TALL / 2 });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const r = RULES[which], n = start, s = steady();
    return `$A = \\matrix{${round(1 - r.away, 1)} & ${r.back} \\\\ ${r.away} & ${round(1 - r.back, 1)}}$ | ${known ? `[c:off by] ${[n, next(n), next(next(n))].map((v) => say(v - s, 1)).join(', ')}${n === s ? '' : ', …'}` : `North: ${say(n)} → ${say(next(n), 1)} → ${say(next(next(n)), 1)}`}`;
  });
  stage.handle({
    at: () => [X(start), Y(0) + TALL / 2], way: 'sideways', to: (x) => put((x - LEFT) / ONE, 1.6),
    axes: [{ label: 'Bikes at North at the start', min: 0, max: 100, step: 1, get: () => start, set: (v) => put(v, 0.5) }],
  });
  stage.choice({ label: 'How many move each day', options: ['Few move', 'Most move'], get: () => which, set: (k) => { if (k !== which) { which = k; start = 70; } } });
  const go = (k, n) => () => { which = k; start = n; stage.update(); };
  const near = (k, d, n) => () => !stage.held && which === k && Math.abs(days()[d] - n) < 0.05;
  return {
    checks: { steady: () => !stage.held && !which && start === steady(), third: near(0, 3, 65), other: near(1, 1, 60) },
    solve: { steady: go(0, 60), third: go(0, 100), other: go(1, 0) },
  };
});
