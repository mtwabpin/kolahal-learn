// The tip of a ballpoint pen, cut open. The ball rolls on the paper without slipping, and its surface is kept as small pieces that each carry a film of ink:
// full where they come out of the ink, half where they have touched the paper.
visual('things-pen-ball', (stage) => {
  const R = 32, MM = 1 / (2 * R), PARTS = 72, CUP = 62, LEFT = 70, RIGHT = 290; // a ball of 1 mm; the ink touches it up to CUP degrees from its top
  let x = LEFT, way = 1, angle = 0, went = 0, mode = 0, film = [], line = [], near = 0, back = 0;
  const ROUND = 2 * Math.PI * R, STORE = ROUND * 0.5; // how far the ink at the ball lasts when no more comes after it
  function fresh(next) {
    mode = next;
    x = LEFT; way = 1; angle = went = back = 0; near = STORE;
    line = Array.from({ length: RIGHT - LEFT + 1 }, () => 0);
    // From the top on, clockwise. In front of the ball the ink is full, behind it the paper has taken its half.
    film = Array.from({ length: PARTS }, (_, k) => { const a = k * 360 / PARTS; return mode === 1 ? 0 : a <= 180 || a > 360 - CUP ? 1 : 0.5; });
  }
  function step(d) { // a small way to the right, or to the left
    x += d;
    if (d * way < 0) { way = -way; if (mode === 2) line.fill(0); } // overhead each pass is a line of its own
    if (mode === 1) return; // the ball is stuck
    angle += d / R;
    went += Math.abs(d);
    if (d < 0) back += 1;
    for (let k = 0; k < PARTS; k++) {
      let a = (k / PARTS * 360 + angle * 180 / Math.PI) % 360;
      if (a < 0) a += 360;
      if (a <= CUP || a >= 360 - CUP) film[k] = Math.max(film[k], mode === 2 ? limit(near / (ROUND * 0.15), 0, 1) : 1);
      const before = a - d / R * 180 / Math.PI;
      if ((a - 180) * (before - 180) <= 0 && a !== before) { // it has passed the paper
        for (let i = -3; i <= 3; i++) { const at = Math.round(x) - LEFT + i; if (at >= 0 && at < line.length && at * way <= (x - LEFT) * way) line[at] = Math.max(line[at], film[k]); }
        film[k] /= 2;
      }
    }
    if (mode === 2) near = Math.max(0, near - Math.abs(d));
  }
  function move(to) { const goal = limit(to, LEFT, RIGHT); while (Math.abs(goal - x) > 1e-6) step(limit(goal - x, -1, 1)); }
  fresh(0);

  const W = 360, H = 300, PAPER = 240, BY = PAPER - R;
  const svg = stage.svg(W, H, 'The tip of a ballpoint pen, cut open: a ball in a socket with ink above it, on paper');
  const world = svg.group(), paper = world.add('rect', { x: 10, y: PAPER, width: 340, height: 26, class: 'f area plain' });
  world.add('path', { d: `M10 ${PAPER}H350`, class: 'f' });
  const trace = world.add('path', { class: 'a plain solid' }), pen = world.group();
  const IN = R + 2, rad = (d) => d * Math.PI / 180, on = (r, a) => `${round(r * Math.sin(rad(a)), 1)} ${round(-r * Math.cos(rad(a)), 1)}`;
  const LIP = 114;
  const inside = pen.add('path', { class: 'a area plain', style: 'fill-opacity:.55', d: `M-9 ${-BY - 4}V-64Q-9 -54 -20 -46Q${on(IN + 8, -48)} ${on(IN, -CUP)}A${IN} ${IN} 0 0 1 ${on(IN, CUP)}Q${on(IN + 8, 48)} 20 -46Q9 -54 9 -64V${-BY - 4}Z` });
  const air = pen.add('path', { style: 'fill:var(--card);stroke:none' });
  for (const s of [-1, 1]) pen.add('path', { class: 'e area bold', d: `M${s * 9} ${-BY - 4}V-64Q${s * 9} -54 ${s * 20} -46Q${on(IN + 8, s * 48)} ${on(IN, s * CUP)}A${IN} ${IN} 0 0 ${s > 0 ? 1 : 0} ${on(IN, s * LIP)}L${on(IN + 5, s * (LIP - 2))}L${s * 52} -44L${s * 62} -96V${-BY - 4}` });
  pen.add('circle', { r: R, style: 'fill:var(--card);stroke:none' });
  pen.add('circle', { r: R, class: 'f area' });
  const wet = Array.from({ length: PARTS }, () => pen.add('path', { class: 'a', style: 'stroke-linecap:butt' })), mark = pen.add('path', { class: 'f bold' });
  const turn = pen.add('path', { class: 'f bold' }), tip = pen.add('path', { class: 'f solid' });
  const halo = world.add('circle', { r: 14, class: 'e halo' }), grip = world.add('circle', { r: 8, class: 'e grip' });
  const inkName = svg.add('text', { class: 'a' }, 'ink'), ballName = svg.add('text', { class: 'f' }, 'ball'), paperName = svg.add('text', { x: 20 }, 'paper');
  const GY = 62, flip = (y) => (mode === 2 ? H - y : y);

  function draw() {
    svg.set(world.root, { transform: mode === 2 ? `translate(0 ${H}) scale(1 -1)` : null });
    svg.set(pen.root, { transform: `translate(${round(x)} ${BY})` });
    for (const e of [halo, grip]) svg.set(e, { cx: x + 36, cy: GY });
    // Overhead the ink stays where it is heavy, and air comes in between it and the ball.
    const gone = mode === 2 ? 1 - near / STORE : 0;
    svg.show(air, gone > 0.02);
    svg.set(air, { d: `M-${round(9 + gone * 11)} ${round(-46 - gone * 26)}Q0 ${round(-52 - gone * 40)} ${round(9 + gone * 11)} ${round(-46 - gone * 26)}L${on(IN + 5, 44 * gone)}A${IN} ${IN} 0 0 0 ${on(IN + 5, -44 * gone)}Z` });
    wet.forEach((w, k) => {
      const a = k / PARTS * 360 + angle * 180 / Math.PI, thick = film[k] * 5;
      svg.show(w, thick > 0.1);
      svg.set(w, { d: `M${on(R + thick / 2 - 1, a - 2.8)}L${on(R + thick / 2 - 1, a + 2.8)}`, style: `stroke-linecap:butt;stroke-width:${round(thick, 1)}` });
    });
    const a0 = angle * 180 / Math.PI;
    svg.set(mark, { d: `M0 0L${on(R - 7, a0)}` });
    let d = '';
    for (let i = 0; i < line.length; i++) if (line[i] > 0) { let j = i; while (j + 1 < line.length && line[j + 1] > 0) j++; d += `M${LEFT + i - 1} ${PAPER}L${Array.from({ length: j - i + 1 }, (_, q) => `${LEFT + i + q} ${round(PAPER - 3.2 * line[i + q], 1)}`).filter((_, q) => q % 4 === 0 || q === j - i).join('L')}V${PAPER + 4}H${LEFT + i - 1}Z`; i = j; }
    svg.set(trace, { d });
    svg.set(turn, { d: mode === 1 ? '' : `M${on(15, way * 60)}A15 15 0 0 ${way > 0 ? 1 : 0} ${on(15, way * 140)}` });
    svg.set(tip, { d: mode === 1 ? '' : `M${on(15, way * 168)}L${on(21, way * 138)}L${on(9, way * 134)}Z` });
    const right = x < 200;
    svg.set(inkName, { x: right ? x + 18 : x - 18, class: right ? 'a' : 'a end', y: flip(122) + 5 });
    svg.set(ballName, { x: right ? x + 50 : x - 50, class: right ? 'f' : 'f end', y: flip(218) + 5 });
    svg.set(paperName, { y: flip(PAPER + 13) + 5 });
  }
  stage.drawn(draw);
  const rounds = () => went / ROUND, wrote = () => line.reduce((n, v) => n + (v > 0.05 ? 1 : 0), 0) * MM;
  stage.numbers(() => `The ball has turned **${say(rounds(), 1)}** times | [a:Line]: **${say(wrote(), 1)} mm**`);
  stage.handle({
    at: () => [x + 36, flip(GY)], way: 'sideways', to: (px) => move(px - 36),
    axes: [{ label: 'The pen, from left to right', min: LEFT, max: RIGHT, step: 5, get: () => x, set: move, say: () => `line ${say(wrote(), 1)} mm` }],
  });
  stage.choice({ label: 'What is different', options: ['On paper', 'Ball stuck', 'Overhead'], get: () => mode, set: fresh });
  const dry = () => mode === 2 && near <= 0;
  return {
    checks: { turn: () => mode === 0 && rounds() >= 1, back: () => mode === 0 && back > 70 && rounds() > 1.3, stuck: () => mode === 1 && x > LEFT + 120, above: () => dry() && film.every((f) => f < 0.3) },
    solve: {
      turn() { if (mode) fresh(0); move(RIGHT); stage.update(); },
      back() { if (mode) fresh(0); move(RIGHT); move(LEFT + 40); stage.update(); },
      stuck() { fresh(1); move(RIGHT); stage.update(); },
      above() { fresh(2); move(RIGHT); move(LEFT); move(RIGHT); stage.update(); },
    },
    film: {
      above: async (f) => { await f.press('Overhead', 0.4); await f.set(0, RIGHT); await f.set(0, LEFT); await f.set(0, RIGHT); },
      back: async (f) => { if (x < RIGHT) await f.set(0, RIGHT); await f.set(0, LEFT + 40); },
    },
  };
});
