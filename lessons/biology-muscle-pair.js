// Muscles only pull. A finger shortens one of the two muscles of the upper arm, and the forearm turns. Pushed the other way, the muscle
// hangs loose and nothing turns. Then a ball in the hand, and what the muscle has to pull with to hold it.
visual('biology-muscle-pair', (stage) => {
  const W = 360, H = 300, UPPER = 136, HAND = 168, NEAR = 21, LEAST = 10, MOST = 130, GAIN = 1.7, LOOSE = 14, RAD = Math.PI / 180;
  // How far the elbow is bent, how loose each muscle hangs, and where the ball is, in cm from the elbow.
  let bend = 40, loose = [0, 0], load = 0, ball = 32;

  // ---- The arm ----

  // Places from the elbow: a goes toward the shoulder, b to the side to which the arm bends.
  const forearm = (r, deg = load ? 90 : bend) => [-r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
  /** Where the muscles hold on: the front one before the elbow, the back one behind it. */
  const ends = (i, deg = bend) => (i ? [[UPPER - 8, -15], [NEAR * Math.cos((deg + 32) * RAD), -NEAR * Math.sin((deg + 32) * RAD)]] : [[UPPER, 15], forearm(NEAR, deg)]);
  const long = (i, deg = bend) => { const [p, q] = ends(i, deg); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  /** The bend at which a muscle has this length. */
  function bendFor(i, length) {
    let [low, high] = [LEAST, MOST];
    for (let k = 0; k < 30; k++) { const mid = (low + high) / 2; if ((long(i, mid) > length) === (i === 0)) low = mid; else high = mid; }
    return (low + high) / 2;
  }
  /** A muscle gets this length by itself. Shorter than it was: it turns the arm. Longer: it hangs loose. */
  function shorten(i, length) {
    const now = long(i);
    if (length < now) { bend = round(bendFor(i, Math.max(length, long(i, i ? LEAST : MOST))), 2); loose = [0, 0]; } else loose[i] = Math.min(length - now, LOOSE);
  }
  /** The ball weighs 20 N. The tendon is 4 cm from the elbow. */
  const pull = () => 20 * ball / 4;

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'An arm with its bones, a muscle in front of the upper arm and one behind it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  // With a ball the arm hangs down, and the picture is turned by a quarter.
  const at = ([a, b]) => (load ? [92 + b, 222 - a] : [160 - a, 214 - b]);
  const point = (p) => at(p).map((v) => round(v, 1)).join(' ');
  const skin = svg.add('path');
  const back = svg.group(), bones = svg.add('path', { class: 'f', style: 'stroke-width:15' }), inner = svg.add('path', { style: 'stroke:var(--card);stroke-width:11' });
  const joint = svg.add('circle', { r: 11, class: 'f', style: 'fill:var(--card);stroke-width:2' });
  const front = svg.group(), hand = svg.add('circle', { r: 13, class: 'f', style: mix(30) });
  const over = svg.group(), rings = [0, 1].map((i) => [svg.add('circle', { r: 14, class: `${i ? 'a' : 'c'} halo` }), svg.add('circle', { r: 8, class: `${i ? 'a' : 'c'} grip` })]);
  const names = [svg.add('text', { class: 'c strong' }, 'front muscle'), svg.add('text', { class: 'a strong' }, 'back muscle')];
  const weigh = svg.arrow('b bold'), hold = svg.arrow('c bold');

  /** The middle of a muscle's belly: it goes toward the shoulder as the muscle gets shorter. */
  function belly(i) {
    const deg = load ? 90 : bend, [p, q] = ends(i, deg), l = long(i, deg), most = Math.max(long(i, LEAST), long(i, MOST));
    const s = (i ? 78 : 88) - (most - l) * GAIN + (load ? 0 : loose[i] * GAIN), sag = (i ? -1 : 1) * (6 + (load ? 0 : loose[i]) * 0.9), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return { s, p: [p[0] + u[0] * s, p[1] + u[1] * s + sag], from: p, to: q, u, l, thick: 9 + (most - l) * 0.26 };
  }
  function muscle(g, i) {
    const { p, from, to, u, l, thick, s } = belly(i), half = limit(l * 0.27, 28, 40), n = [-u[1], u[0]];
    const on = (along, side) => [p[0] + u[0] * along + n[0] * side, p[1] + u[1] * along + n[1] * side], c = i ? 'a' : 'c';
    const start = Math.min(half, s - 6), slack = load ? 0 : loose[i] * (i ? -1.4 : 1.4);
    const bow = (a, b) => `M${point(a)}Q${point([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + slack])} ${point(b)}`;
    g.clear();
    g.add('path', { d: bow(from, on(-start, 0)) + bow(on(half, 0), to), class: c, style: 'stroke-width:4' });
    g.add('path', { d: `M${point(on(-start, 0))}C${point(on(-start * 0.4, thick * 1.35))} ${point(on(half * 0.4, thick * 1.35))} ${point(on(half, 0))}C${point(on(half * 0.4, -thick * 1.35))} ${point(on(-start * 0.4, -thick * 1.35))} ${point(on(-start, 0))}Z`, class: c, style: `${mix(34)};stroke-width:2` });
  }
  function draw() {
    const tip = forearm(HAND - 12), top = [UPPER + 14, 0];
    svg.set(skin, { d: `M${point(top)}L${point([0, 0])}L${point(tip)}`, style: 'stroke:color-mix(in srgb, var(--muted) 13%, var(--card));stroke-width:58;fill:none' });
    const d = `M${point(top)}L${point([0, 0])}M${point(forearm(-6))}L${point(tip)}`;
    svg.set(bones, { d });
    svg.set(inner, { d });
    const [jx, jy] = at([0, 0]);
    svg.set(joint, { cx: jx, cy: jy });
    muscle(back, 1);
    muscle(front, 0);
    const [hx, hy] = at(forearm(HAND));
    svg.set(hand, { cx: hx, cy: hy });
    rings.forEach((pair, i) => {
      const [x, y] = load ? at(forearm(ball / 4 * NEAR)) : at(belly(i).p);
      for (const e of pair) { svg.set(e, { cx: x, cy: load ? y - 24 : y }); svg.show(e, !load); }
    });
    names.forEach((e) => svg.show(e, !load));
    svg.set(names[0], { x: 2, y: 150 });
    svg.set(names[1], { x: 2, y: 278 });
    over.clear();
    weigh.show(false);
    hold.show(false);
    if (!load) return;
    const [bx, by] = at(forearm(ball / 4 * NEAR)), [tx, ty] = at(forearm(NEAR)), from = at([UPPER, 15]);
    over.add('circle', { cx: bx, cy: by - 24, r: 19, class: 'b', style: `${mix(40)};stroke-width:2` });
    over.add('text', { x: bx, y: by - 19, class: 'middle', style: 'fill:var(--text)' }, '2 kg');
    weigh.to(bx, by + 6, bx, by + 6 + 15 * 1.5, 9);
    over.add('text', { x: Math.min(bx, 322), y: by + 46, class: 'b strong middle' }, '20 N');
    // The pull of the muscle goes along it, 0.75 units for each newton.
    const l = Math.hypot(from[0] - tx, from[1] - ty), k = pull() * 0.75 / l;
    hold.to(tx, ty, tx + (from[0] - tx) * k, ty + (from[1] - ty) * k);
    over.add('text', { x: 142, y: 104, class: 'c strong' }, `muscle: ${say(pull(), 0)} N`);
    // The two distances from the elbow.
    const rule = (to, y, text, c) => {
      over.add('path', { d: `M${jx} ${y - 4}v8M${jx} ${y}H${to}M${to} ${y - 4}v8`, class: c });
      over.add('text', { x: c === 'c' ? jx - 8 : (jx + to) / 2, y: c === 'c' ? y + 4 : y + 17, class: `${c} ${c === 'c' ? 'end' : 'middle'}` }, text);
    };
    rule(tx, 258, '4 cm', 'c');
    rule(bx, 280, `${say(ball, 0)} cm`, 'b');
  }
  stage.drawn(draw);
  stage.numbers(() => (load ? `The muscle pulls with **${say(pull() / 20, 1)} times** the weight of the ball` : `Elbow bent by: **${say(bend, 0)}°**${Math.max(...loose) > 5 ? ' | **a muscle hangs loose**' : ''}`));

  // ---- What a finger moves ----

  const arms = [0, 1].map((i) => stage.handle({
    at: () => at(belly(i).p), to: (x) => { if (!load) { const now = at(belly(i).p)[0]; shorten(i, long(i) + loose[i] + (x - now) / GAIN); } }, way: 'sideways',
    axes: [{
      label: i ? 'Length of the back muscle' : 'Length of the front muscle', min: 0, max: 60, step: 1,
      get: () => (long(i) + loose[i] - Math.min(long(i, LEAST), long(i, MOST))) * GAIN * 0.99, set: (v) => { if (!load) shorten(i, Math.min(long(i, LEAST), long(i, MOST)) + v / GAIN / 0.99); }, say: (v) => `${say(v / 60 * 100, 0)}%`,
    }],
  }));
  const put = stage.handle({
    at: () => { const [x, y] = [92 + ball / 4 * NEAR, 222]; return [x, y - 24]; }, to: (x) => { ball = limit(Math.round((x - 92) * 4 / NEAR), 8, 32); }, way: 'sideways',
    axes: [{ label: 'The ball, from the elbow', min: 8, max: 32, step: 1, get: () => ball, set: (v) => { ball = v; }, say: (v) => `${v} cm` }],
  });
  put.show(false);
  const change = (v) => { load = v; loose = [0, 0]; arms.forEach((h) => h.show(!v)); put.show(!!v); };
  stage.choice({ label: 'What the arm does', options: ['Arm on a table', 'Holding a ball'], get: () => load, set: change });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { bend: () => !load && bend > 120, push: () => !load && loose[0] > 9, straight: () => !load && bend < 20, ball: () => load === 1 && ball === 20 },
    solve: {
      bend: go(() => { change(0); shorten(0, 0); }), push: go(() => { change(0); shorten(0, long(0) + 12); }),
      straight: go(() => { change(0); shorten(1, 0); }), ball: go(() => { change(1); ball = 20; }),
    },
  };
});
