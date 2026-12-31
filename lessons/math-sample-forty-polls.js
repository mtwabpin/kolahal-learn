// What a confidence interval is: forty polls of the same country, each with an interval around its own result. Pulling one end
// widens all of them, and the line of the true share shows which ones caught it.
visual('math-sample-forty-polls', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 318, TRUE = 0.54, POLLS = 40, SIZES = [100, 400, 1600], FROM = 0.24, TO = 0.84, MOST = 3.5;
  let wide = 1, size = 0, round40 = 12, polls;
  /** The share of yes in each poll: each person asked is one draw. */
  function ask() {
    const n = SIZES[size], random = draws(round40 * 10007 + n);
    polls = Array.from({ length: POLLS }, () => { let yes = 0; for (let i = 0; i < n; i++) if (random() < TRUE) yes++; return yes / n; });
  }
  ask();
  const error = (p) => Math.sqrt(p * (1 - p) / SIZES[size]), caught = (p) => Math.abs(p - TRUE) <= wide * error(p), count = () => polls.filter(caught).length;
  const X = (v) => 14 + (limit(v, FROM, TO) - FROM) / (TO - FROM) * (W - 28), Y = (i) => (i ? 56 + i * 5.7 : 40);

  const svg = stage.svg(W, H, 'Forty intervals, one under the other, and an upright line at the true share');
  for (const v of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
    svg.add('line', { x1: X(v), x2: X(v), y1: 26, y2: 286, class: 'grid' });
    svg.add('text', { x: X(v), y: 304, class: 'middle' }, `${say(v * 100)}%`);
  }
  const lines = polls.map(() => svg.add('line', {})), middles = polls.map(() => svg.add('circle', {}));
  svg.add('line', { x1: X(TRUE), x2: X(TRUE), y1: 22, y2: 288, class: 'e bold' });
  svg.add('text', { x: X(TRUE), y: 14, class: 'e strong middle' }, 'true share 54%');
  const halo = svg.add('circle', { r: 14, cy: Y(0) }), grip = svg.add('circle', { r: 8, cy: Y(0) });

  function draw() {
    polls.forEach((p, i) => {
      const c = caught(p) ? 'd' : 'c', e = wide * error(p);
      svg.set(lines[i], { x1: X(p - e), x2: X(p + e), y1: Y(i), y2: Y(i), class: `${c} ${i && c === 'd' ? '' : 'heavy'}`, style: i && c === 'd' ? 'stroke-width:2' : null });
      svg.set(middles[i], { cx: X(p), cy: Y(i), r: i ? 2.6 : 5, class: `${c} dot`, style: i ? 'stroke-width:.8' : null });
    });
    const c = caught(polls[0]) ? 'd' : 'c', x = X(polls[0] + wide * error(polls[0]));
    svg.set(halo, { cx: x, class: `${c} halo` });
    svg.set(grip, { cx: x, class: `${c} grip` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Top: ${say(polls[0] * 100, 1)}% ± ${say(wide * error(polls[0]) * 100, 1)} | [d:caught ${count()}] | [c:missed ${POLLS - count()}]`);
  const setWide = (v) => { wide = limit(snap(v, 0.1), 0.5, MOST); };
  stage.handle({
    at: () => [X(polls[0] + wide * error(polls[0])), Y(0)], way: 'sideways',
    to: (x) => setWide((FROM + (x - 14) / (W - 28) * (TO - FROM) - polls[0]) / error(polls[0])),
    axes: [{ label: 'Width of all intervals, in standard errors to each side', min: 0.5, max: MOST, step: 0.1, get: () => wide, set: setWide, say: (v) => say(v, 1) }],
  });
  stage.choice({ label: 'People asked in each poll', options: ['100 people', '400', '1600'], get: () => size, set: (v) => { size = v; ask(); } });
  stage.buttons([['Ask 40 new polls', () => { round40++; ask(); }]]);
  return {
    checks: { most: () => size === 0 && count() >= 38, more: () => size === 1, all: () => count() === POLLS },
    solve: {
      most: () => { size = 0; ask(); while (count() < 38) setWide(wide + 0.1); stage.update(); },
      more: () => { size = 1; ask(); stage.update(); },
      all: () => { while (count() < POLLS && wide < MOST) setWide(wide + 0.1); stage.update(); },
    },
  };
});
