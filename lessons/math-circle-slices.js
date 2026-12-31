// The area of a circle: it is cut into slices, its rim is rolled out, and the two halves are pushed into each other.
visual('math-circle-slices', (stage) => {
  const R = 88, X = 180, Y = 124, APART = 0.6, GAP = 12, COUNTS = [6, 12, 24, 48], RULER = 266;
  let pick = 0, open = 0; // 0 is a circle, APART two straight rows, 1 the rows pushed together
  const ease = (t) => t * t * (3 - 2 * t);
  /**
   * A place on the upper half's rim, s along it from its middle, and the direction from there to the slice's tip.
   * The rim is an arc that opens: its length stays, its radius grows.
   */
  function rim(s) {
    const flat = ease(Math.min(open / APART, 1)), bend = (1 - flat) / R, a = s * bend;
    const x = bend > 1e-6 ? Math.sin(a) / bend : s, down = bend > 1e-6 ? (1 - Math.cos(a)) / bend : 0;
    return { x, down, a, flat };
  }
  /** The shift of a half: away from the other while it opens, then into it. */
  function rows() {
    const flat = ease(Math.min(open / APART, 1)), into = ease(limit((open - APART) / (1 - APART), 0, 1)), half = Math.PI / COUNTS[pick];
    // Pushed together, straight edges lie on each other: from slice to slice it is a chord then, a little less than the arc.
    return { top: -R - flat * GAP + into * (R * Math.cos(half) / 2 + GAP), side: into * R * Math.sin(half) / 2, squeeze: 1 - into * (1 - Math.sin(half) / half) };
  }
  /** The slices of one half as paths; half is −1 for the upper one, 1 for the lower one. */
  function slices(half) {
    const count = COUNTS[pick] / 2, wide = Math.PI * R / count, { top, side, squeeze } = rows(), out = [];
    for (let i = 0; i < count; i++) {
      const { x, down, a } = rim((i - (count - 1) / 2) * wide), part = wide / R / 2;
      // The slice itself never bends: its tip, and its rim around that.
      const tip = [x * squeeze - Math.sin(a) * R, top + down + Math.cos(a) * R];
      const at = (v) => { const q = [tip[0] + Math.sin(a + v) * R, tip[1] - Math.cos(a + v) * R]; return place(q, half, side); };
      out.push(`M${place(tip, half, side)}L${at(-part)}A${R} ${R} 0 0 ${half < 0 ? 1 : 0} ${at(part)}Z`);
    }
    return out;
  }
  const place = ([x, y], half, side) => `${round(X + x + half * -side, 1)} ${round(Y + (half < 0 ? y : -y), 1)}`;
  /** Where the rim of the upper half ends: this is what the finger pulls. */
  function end(t = open) {
    const before = open;
    open = t;
    const { x, down } = rim(Math.PI * R / 2), { top, side, squeeze } = rows();
    open = before;
    return [X + x * squeeze + side, Y + top + down];
  }

  const svg = stage.svg(360, 304, 'A circle cut into slices, which can be laid out in two rows');
  const all = svg.group(), rule = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const high = svg.add('line', { class: 'c bold' }), name = svg.add('text', { class: 'c strong' }, 'r');
  // The rolled out half of the rim, measured in radii.
  const from = X - Math.PI * R / 2, to = X + Math.PI * R / 2;
  rule.add('line', { x1: from, x2: to, y1: RULER, y2: RULER, class: 'a heavy' });
  for (let i = 0; i <= 3; i++) {
    rule.add('line', { x1: from + i * R, x2: from + i * R, y1: RULER - 8, y2: RULER + 8, class: 'c bold' });
    if (i < 3) rule.add('text', { x: from + (i + 0.5) * R, y: RULER + 22, class: 'c strong middle' }, 'r');
  }
  rule.add('line', { x1: to, x2: to, y1: RULER - 8, y2: RULER + 8, class: 'a bold' });
  rule.add('text', { x: X, y: RULER - 12, class: 'a strong middle' }, 'half the rim ≈ 3.14 r');
  stage.drawn(() => {
    all.clear();
    for (const half of [-1, 1]) for (const d of slices(half)) all.add('path', { d, class: `${half < 0 ? 'a' : 'b'} area`, style: COUNTS[pick] > 24 ? 'stroke-width:.8' : '' });
    svg.show(rule, open >= APART);
    const y = Y + rows().top, x = from - 12;
    svg.show(high, open === 0 || open === 1);
    svg.show(name, open === 0 || open === 1);
    if (open === 1) { svg.set(high, { x1: x, x2: x, y1: Y - R / 2, y2: Y + R / 2 }); svg.set(name, { x: x - 14, y: Y + 5 }); }
    else { svg.set(high, { x1: X, x2: X, y1: Y, y2: y }); svg.set(name, { x: X + 8, y: Y - R / 2 }); }
    svg.set(grip.root, { transform: `translate(${end().map((v) => round(v, 1)).join(' ')})` });
  });
  stage.numbers(() => (open === 1 ? '[a:about 3.14 r] long · [c:about r] high' : open >= APART ? 'Now push the two rows together' : 'Pull the end of the rim outward'));
  const setOpen = (t) => { open = t < 0.03 ? 0 : t > 0.95 ? 1 : Math.abs(t - APART) < 0.04 ? APART : t; };
  stage.handle({
    at: () => end(),
    // The place on the way that is nearest to the finger, not far from where it is.
    to: (x, y) => {
      // The way down lies close to the way up, so the two are kept apart: back to the circle it goes only for a finger well to the left.
      const second = open >= APART, low = second && x > end(APART)[0] - 25 ? APART : Math.max(0, open - 0.3), high = second ? Math.min(1, open + 0.3) : Math.min(APART, open + 0.3);
      let best = open, least = Infinity;
      for (let t = low; t <= high + 1e-9; t += 0.01) {
        const [ex, ey] = end(Math.min(t, 1)), far = Math.hypot(ex - x, ey - y);
        if (far < least) [best, least] = [t, far];
      }
      setOpen(best);
    },
    axes: [{ label: 'How far the circle is rolled out', min: 0, max: 1, step: 0.1, get: () => open, set: setOpen, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.choice({ label: 'Slices', options: COUNTS.map((n, i) => (i ? `${n}` : `${n} slices`)), get: () => pick, set: (i) => { pick = i; } });
  const set = (i, t) => () => { pick = i; open = t; stage.update(); };
  return {
    checks: { rolled: () => open >= APART && open < 1, together: () => open === 1, fine: () => open === 1 && pick === 3 },
    solve: { rolled: set(0, APART), together: set(0, 1), fine: set(3, 1) },
  };
});
