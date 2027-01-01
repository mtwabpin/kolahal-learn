// A card slides across, and half way a finger sends it back. The finger pulls the place where that happens. Below is its speed: with one way of turning back it jumps, with the other it doesn't.
visual('programming-motion-caught', (stage) => {
  const W = 360, H = 318, FROM = 96, LONG = 220, CM = 6, T = 0.5, SPRING = 8, L = 46, R = 346, TOP = 160, LOW = 296, MOST = 20, LAST = 1.3;
  let place = 0.8, keep = 0, t = LAST, before = '';

  const soft = (u) => 3 * u * u - 2 * u ** 3;
  /** The time at which it is at the place v on its way there. */
  const when = (v) => { let low = 0, high = 1; for (let n = 0; n < 40; n++) { const u = (low + high) / 2; if (soft(u) < v) low = u; else high = u; } return low * T; };
  const speedThere = (s) => { const u = limit(s / T, 0, 1); return 6 * u * (1 - u) / T * CM; };
  /** Place (0 to 1) and speed (cm in a second) at the time s, when it is sent back at the time `turn`. */
  function state(s, turn = when(place)) {
    if (s < turn) return [soft(s / T), speedThere(s)];
    const r = s - turn;
    if (!keep) { const u = Math.min(r / T, 1); return [place * (1 - soft(u)), -place * 6 * u * (1 - u) / T * CM]; }
    const v = speedThere(turn) / CM, b = v + SPRING * place, e = Math.exp(-SPRING * r); // a spring that doesn't swing, and begins with the speed it has
    return [(place + b * r) * e, (b - SPRING * (place + b * r)) * e * CM];
  }
  const speed = () => speedThere(when(place)), jump = () => (keep ? 0 : speed());

  const svg = stage.svg(W, H, 'A card on its way there and back, with dots at equal steps of time, and below it its speed over time');
  const X = (v) => FROM + v * LONG, TX = (s) => L + s / LAST * (R - L), VY = (v) => (TOP + LOW) / 2 - v / MOST * (LOW - TOP) / 2;
  svg.add('line', { x1: X(0), x2: X(1), y1: 74, y2: 74, class: 'axis' });
  svg.add('text', { x: 4, y: 26, class: 'a strong' }, 'there →');
  svg.add('text', { x: 4, y: 130, class: 'b strong' }, '← back');
  const dots = svg.group(), ghost = svg.add('rect', { y: 54, width: 40, height: 40, rx: 8, class: 'e dashed', style: 'fill:none' });
  const card = svg.group();
  card.add('rect', { x: -20, y: 54, width: 40, height: 40, rx: 8, class: 'e solid plain' });
  card.add('path', { d: 'M-11 66H11M-11 74H11M-11 82H2', style: 'stroke:var(--card);stroke-width:2.5;fill:none' });
  const grip = [svg.add('circle', { cy: 74, r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.6' }), svg.add('circle', { cy: 74, r: 8, class: 'e grip' })];
  svg.add('path', { d: `M${L} ${TOP}V${LOW}M${L} ${VY(0)}H${R}`, class: 'axis' });
  svg.add('text', { x: R, y: TOP + 6, class: 'end' }, 'speed in cm/s');
  for (const v of [-10, 10]) { svg.add('line', { x1: L, x2: R, y1: VY(v), y2: VY(v), class: 'grid' }); svg.add('text', { x: L - 6, y: VY(v) + 4, class: 'end' }, say(v)); }
  svg.add('text', { x: L - 6, y: VY(0) + 4, class: 'end' }, '0');
  svg.add('text', { x: R, y: VY(0) + 17, class: 'end' }, 'time');
  const lines = ['a heavy', 'b heavy'].map((c) => svg.add('path', { class: c, style: 'fill:none' })), cliff = svg.add('line', { class: 'c heavy', style: 'stroke-dasharray:3 4' }), said = svg.add('text', { class: 'c strong' });
  const now = svg.add('circle', { r: 5, class: 'e dot' });

  const run = stage.motion((s) => { t = Math.min(LAST, t + s * 0.6); draw(); if (t >= LAST) run.rest(); }, { go: false });
  const play = () => { t = 0; run.go(); };
  function draw() {
    const key = `${place} ${keep}`;
    if (before && before !== key && !stage.calm && !stage.held) play();
    if (!stage.held || !before) before = key;
    const turn = when(place), resting = !run.on || stage.held;
    dots.clear();
    for (let s = 0; s < turn; s += 1 / 30) dots.add('circle', { cx: X(state(s)[0]), cy: 42, r: 3.5, class: 'a dot' });
    for (let s = turn; s < LAST; s += 1 / 30) if (state(s)[0] > 0.003) dots.add('circle', { cx: X(state(s)[0]), cy: 107, r: 3.5, class: 'b dot' });
    svg.set(ghost, { x: X(place) - 20 });
    svg.show(ghost, !resting);
    const [x, v] = resting ? [place, 0] : state(t);
    svg.set(card.root, { transform: `translate(${round(X(x), 1)} 0)` });
    for (const e of grip) svg.set(e, { cx: X(place) });
    const line = (from, to) => `M${Array.from({ length: 51 }, (_, n) => from + (to - from) * n / 50).map((s, n) => `${round(TX(s), 1)} ${round(VY(n === 50 && to === turn ? speedThere(turn) : state(s)[1]), 1)}`).join('L')}`;
    svg.set(lines[0], { d: line(0, turn) });
    svg.set(lines[1], { d: line(turn, LAST) });
    svg.show(cliff, jump() > 0);
    svg.show(said, jump() > 0);
    svg.set(cliff, { x1: TX(turn), x2: TX(turn), y1: VY(speed()), y2: VY(0) });
    svg.set(said, { x: TX(turn) + 9, y: VY(speed() / 2) + 9 }, 'jump');
    svg.show(now, !resting);
    svg.set(now, { cx: TX(t), cy: VY(v) });
  }
  const set = (v) => { place = limit(snap(v, 0.05), 0.05, 0.95); };
  stage.drawn(draw);
  stage.handle({ at: () => [X(place), 74], way: 'sideways', to: (x) => set((x - FROM) / LONG), axes: [{ label: 'Where the card is sent back', min: 0.05, max: 0.95, step: 0.05, get: () => place, set, say: (v) => `${Math.round(v * 100)}% of the way` }] });
  stage.numbers(() => `before ${say(speed(), 0)} cm/s | after ${keep ? `${say(speed(), 0)} cm/s` : '**0 cm/s**'}`);
  stage.choice({ label: 'How it turns back', options: ['Start again', 'Keep the speed'], get: () => keep, set: (i) => { keep = i; } });
  stage.buttons([['Play slowly', play]]);
  const go = (v, k) => () => { [place, keep] = [v, k]; stage.update(); };
  return {
    checks: { most: () => !stage.held && !keep && Math.abs(place - 0.5) < 0.06, least: () => !stage.held && !keep && speed() < 10, keep: () => !stage.held && keep === 1 && speed() > 15 },
    solve: { most: go(0.5, 0), least: go(0.95, 0), keep: go(0.5, 1) },
    test: { state, when, speed, go },
  };
});
