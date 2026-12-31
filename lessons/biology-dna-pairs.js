// DNA: one strand is there, and half of the other. A finger brings the bases that are missing. Then the ladder is twisted.
visual('biology-dna-pairs', (stage) => {
  const TOP = 'TACGGATCAG', N = TOP.length, FREE = 5, GAP = 33, R = 58, TRAY = 262;
  const KINDS = ['A', 'T', 'G', 'C'], PARTNER = { A: 'T', T: 'A', G: 'C', C: 'G' }, COLOR = { A: 'c', T: 'a', G: 'd', C: 'b' };
  const filled = Array.from({ length: N }, (_, i) => i < FREE);
  let drag = null, words = '', twist = 0;
  const X = (i) => 31.5 + GAP * i, home = (k) => [45 + 90 * k, TRAY - 30], whole = () => filled.every(Boolean);
  const open = () => filled.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);

  /** Puts a base of this kind at place i of the open strand, if it fits there. */
  function put(kind, i) {
    if (filled[i]) return;
    if (PARTNER[TOP[i]] === kind) { filled[i] = true; words = `**${kind}** fits on **${TOP[i]}**`; } else words = `**${kind}** does not fit on **${TOP[i]}**`;
  }
  /** What is under a base that is held at (x, y): an open place, or null. */
  const under = (x, y) => (y > 200 ? null : open().find((i) => Math.abs(X(i) - x) < GAP / 2 + 3) ?? null);

  const svg = stage.svg(360, 272, 'A strand of DNA with ten bases. The other strand is there for five of them');
  const back = svg.group(), rungs = svg.group(), front = svg.group(), tray = svg.group();
  // From the strand (0) to the middle. A and T end in a point and a notch, G and C in a bump and a hollow. A and G are longer.
  const SHAPE = {
    A: 'M-12 0V62L0 72L12 62V0Z', T: 'M-12 0V50L0 40L12 50V0Z', G: 'M-12 0V62A12 10 0 0 0 12 62V0Z', C: 'M-12 0V50A12 10 0 0 1 12 50V0Z',
  };
  const LETTER = { A: 34, G: 34, T: 25, C: 25 };
  /** A base from the strand at (x, y), up (-1) or down (1), and as tall as it is seen when turned. */
  function base(at, kind, x, y, tall, wide = 1) {
    at.add('path', { d: SHAPE[kind], transform: `translate(${x} ${y}) scale(${wide} ${tall})`, class: `${COLOR[kind]} solid`, style: 'stroke:var(--card);stroke-width:1.5' });
    if (Math.abs(tall) > 0.4) at.add('text', { x, y: y + LETTER[kind] * tall + 5, class: 'middle on', style: 'font-size:15px' }, kind);
  }
  function draw() {
    if (drag && !stage.held) { const i = under(drag.x, drag.y); if (i !== null) put(drag.kind, i); drag = null; }
    const middle = 92 + 44 * twist, turn = (i) => (i - (N - 1) / 2) * twist * TAU / 10;
    for (const g of [back, rungs, front, tray]) g.clear();
    for (const side of [-1, 1]) {
      // A helix that turns to the right, as DNA does: seen from the side, the strand in front goes down to the right.
      // The strand in short pieces: those behind the bases first, and those in front of them last.
      let d = ['', ''], last = null;
      for (let u = -0.45; u < N - 0.5; u += 0.1) {
        const here = side < 0 || filled[limit(Math.round(u), 0, N - 1)], a = turn(u), far = side * Math.sin(a) > 0.01 ? 0 : 1;
        const p = `${X(u).toFixed(1)} ${(middle + side * R * Math.cos(a)).toFixed(1)}`;
        if (here && last) d[far] += `M${last}L${p}`;
        last = here ? p : null;
      }
      back.add('path', { d: d[0], class: 'f', style: 'stroke-width:7;stroke-opacity:.5' });
      front.add('path', { d: d[1], class: 'f', style: 'stroke-width:7' });
    }
    const near = drag ? under(drag.x, drag.y) : null;
    for (let i = 0; i < N; i++) {
      const c = Math.cos(turn(i)), wide = 1 - 0.4 * twist;
      base(rungs, TOP[i], X(i), middle - R * c, c, wide);
      if (filled[i]) base(rungs, PARTNER[TOP[i]], X(i), middle + R * c, -c, wide);
      else rungs.add('rect', { x: X(i) - 12, y: middle + 18, width: 24, height: R - 18, rx: 4, class: i === near ? 'e bold' : 'f dashed' });
    }
    if (whole()) return;
    KINDS.forEach((kind, k) => {
      const [x, y] = home(k);
      const held = drag?.kind === kind;
      tray.add('circle', { cx: x, cy: y, r: 41, style: 'fill:var(--tile);stroke:none' });
      if (!held) piece(kind, x, y);
    });
    if (drag) piece(drag.kind, drag.x, drag.y);
  }
  function piece(kind, x, y) {
    const low = y + (LETTER[kind] === 34 ? 34 : 25);
    base(tray, kind, x, low, -1);
    tray.add('path', { d: `M${x - 15} ${low}H${x + 15}`, class: 'f', style: 'stroke-width:7' });
  }
  stage.drawn(draw);
  stage.numbers(() => (whole() ? (twist ? `**10 pairs** | ${twist > 0.97 ? 'one full turn' : `${Math.round(twist * 360)}° of a turn`}` : '**10 pairs** | not twisted yet') : `**${filled.filter(Boolean).length} of 10** pairs${words ? ` | ${words}` : ''}`));
  const handles = KINDS.map((kind, k) => stage.handle({
    at: () => (drag?.kind === kind ? [drag.x, drag.y] : home(k)),
    to: (x, y) => { drag = { kind, x: limit(x, 12, 348), y: limit(y, 30, 240) }; },
    axes: [{ label: `Put ${kind} at an open place`, min: 0, max: N - FREE, step: 1, get: () => 0, set: (v) => { if (v) put(kind, FREE - 1 + Math.round(v)); }, say: (v) => (v ? `place ${v}` : 'not placed') }],
  }));
  const slider = stage.slider({ label: 'Twist the ladder', color: 'e', min: 0, max: 360, step: 10, get: () => Math.round(twist * 360), set: (v) => { twist = v / 360; }, say: (v) => `${v}°` });
  const again = stage.buttons([['Open it again', () => { filled.fill(false, FREE); twist = 0; words = ''; }]]);
  const which = () => { for (const h of handles) h.show(!whole()); slider.show(whole()); again.show(whole()); };
  stage.again.push(which);
  which();
  /** A finger brings so many bases, one after another. */
  const film = (n, seconds) => async (finger) => { for (const i of open().slice(0, n)) await finger.move(home(KINDS.indexOf(PARTNER[TOP[i]])), [X(i), 122], seconds); };
  const fill = (n, turned = 0) => () => { filled.fill(true, FREE, FREE + n); twist = turned; stage.update(); };
  return {
    checks: { pair: () => open().length < N - FREE, strand: whole, helix: () => whole() && twist > 0.95 },
    solve: { pair: fill(1), strand: fill(5), helix: fill(5, 1) },
    film: { pair: film(1, 1.2), strand: film(5, 0.6), helix: async (finger) => { await film(5, 0.3)(finger); await finger.set(KINDS.length, 360); } },
  };
});
