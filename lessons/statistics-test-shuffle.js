// One idea behind the tests: everyone keeps their value, and the labels of the groups are mixed by rubbing over the people. What each mix gives is put on
// a heap, for t, F or chi-square, and over the heap lies the curve that the formula has for it. All people are invented, and the chance has a fixed start.
visual('statistics-test-shuffle', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 316, BAND = [26, 118], FLOOR = 282, HIGH = 128, MANY = 1000, RUB = 28, COLORS = ['a', 'b', 'e'], sum = (l) => l.reduce((s, v) => s + v, 0);
  const gamma = (v) => (v === 0.5 ? Math.sqrt(Math.PI) : v === 1 ? 1 : (v - 1) * gamma(v - 1)); // for halves and whole numbers
  /** Between and within the groups, as in the analysis of variance. With two groups F is t squared. */
  function F(values, labels, k) {
    const n = values.length, m = sum(values) / n, groups = Array.from({ length: k }, (_, g) => values.filter((_, i) => labels[i] === g)), means = groups.map((g) => sum(g) / g.length);
    const between = sum(groups.map((g, i) => g.length * (means[i] - m) ** 2)), within = sum(groups.map((g, i) => sum(g.map((v) => (v - means[i]) ** 2))));
    return { means, F: between / (k - 1) / (within / (n - k)) };
  }
  const t = (values, labels) => { const r = F(values, labels, 2); return Math.sign(r.means[1] - r.means[0]) * Math.sqrt(r.F); };
  function chi(values, labels) {
    const n = values.length, T = sum(values), one = values.filter((_, i) => labels[i] === 0), d = sum(one) - one.length * T / n;
    return d * d * n ** 3 / (one.length * (n - one.length) * T * (n - T));
  }
  const repeat = (...counts) => counts.flatMap((n, g) => Array(n).fill(g));
  const SETS = [
    { name: 't', values: [31, 36, 38, 42, 44, 45, 47, 50, 53, 55, 58, 64, 40, 46, 49, 51, 54, 57, 59, 60, 62, 66, 69, 74], labels: repeat(12, 12), of: t, from: -4.5, to: 4.5, step: 0.3, tick: 2, two: true,
      curve: (v) => gamma(11.5) / gamma(11) / Math.sqrt(22 * Math.PI) * (1 + v * v / 22) ** -11.5 },
    { name: 'F', values: [34, 39, 43, 45, 48, 52, 55, 60, 42, 45, 50, 53, 55, 58, 63, 67, 46, 51, 54, 59, 62, 64, 68, 73], labels: repeat(8, 8, 8), of: (v, l) => F(v, l, 3).F, from: 0, to: 9, step: 0.3, tick: 2,
      curve: (v) => (1 + 2 * v / 21) ** -11.5 },
    { name: '\\chi^2', values: [...Array.from({ length: 25 }, (_, i) => (i < 16 ? 1 : 0)), ...Array.from({ length: 23 }, (_, i) => (i < 7 ? 1 : 0))], labels: repeat(25, 23), of: chi, from: 0, to: 9, step: 1, tick: 2, yes: true,
      curve: null }, // as steps from its shares: the density has no top at 0
  ].map((s) => ({ ...s, now: [...s.labels], real: s.of(s.values, s.labels), list: [], random: draws(21) }));
  /** The share of a bell curve left of z (Abramowitz and Stegun 7.1.26), for chi-square with one degree of freedom. */
  const below = (z) => { const x = Math.abs(z) / Math.SQRT2, q = 1 / (1 + 0.3275911 * x), e = 1 - (((((1.061405429 * q - 1.453152027) * q) + 1.421413741) * q - 0.284496736) * q + 0.254829592) * q * Math.exp(-x * x); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; };
  function tails(v, f) { // both tails of Student's t, by Simpson's rule
    const part = (to) => { let s = 0; for (let k = 0; k <= 400; k++) s += Math.cos(to * k / 400) ** (f - 1) * (k % 400 ? (k % 2 ? 4 : 2) : 1); return s * to / 1200; };
    return Math.max(0, 1 - part(Math.atan(Math.abs(v) / Math.sqrt(f))) / part(Math.PI / 2));
  }
  SETS[0].p = tails(SETS[0].real, 22); SETS[1].p = (1 + 2 * SETS[1].real / 21) ** -10.5; SETS[2].p = 2 * (1 - below(Math.sqrt(SETS[2].real)));
  let set = 0, todo = 0;
  const now = () => SETS[set], far = (s, v) => (s.two ? Math.abs(v) : v) >= Math.abs(s.real) - 1e-9;
  function shuffle() {
    const s = now();
    for (let i = s.now.length - 1; i > 0; i--) { const k = Math.floor(s.random() * (i + 1)); [s.now[i], s.now[k]] = [s.now[k], s.now[i]]; }
    s.list.push(s.of(s.values, s.now));
  }

  const svg = stage.svg(W, H, 'People with the labels of their groups, and below a heap of what the mixed labels give, with a curve over it');
  svg.add('rect', { x: 6, y: BAND[0], width: W - 12, height: BAND[1] - BAND[0], rx: 12, class: 'f area plain', style: 'fill-opacity:.12' });
  const head = svg.add('text', { x: 8, y: 16, class: 'strong' }), side = svg.add('text', { x: 352, y: 16, class: 'end' });
  const answers = [[35, 'yes'], [207, 'no']].map(([x, word]) => svg.add('text', { x, y: 44, class: 'strong' }, word));
  const people = COLORS.map((c) => svg.add('path', { class: `${c} solid`, style: 'stroke-width:1' })), means = COLORS.map((c) => svg.add('path', { class: `${c} heavy` }));
  const heap = svg.add('path', { class: 'f area', style: 'stroke-width:1' }), rare = svg.add('path', { class: 'c area', style: 'stroke-width:1;fill-opacity:1' }), curve = svg.add('path', { class: 'd bold' });
  const truth = svg.add('path', { class: 'c bold' }), word = svg.add('text', { class: 'c strong' }), mark = svg.add('path', { class: 'solid', style: '--c:var(--text)' });
  svg.add('line', { x1: 8, x2: 352, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const ticks = svg.group();
  /** Round, square or a triangle: the group is seen without its color too. */
  const shape = (g, x, y) => [`M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`, `M${x - 4.5} ${y - 4.5}h9v9h-9Z`, `M${x} ${y - 5.5}l5.5 9.5h-11Z`][g];
  const places = SETS.map((s) => {
    const count = {};
    if (s.yes) return s.values.map((v) => { const k = count[v] = (count[v] ?? -1) + 1; return [(v ? 40 : 212) + (k % 8) * 15, 56 + Math.floor(k / 8) * 18]; });
    const rows = []; // each in the lowest row where nobody stands in the way
    return s.values.map((v) => { const x = 180 + (v - 52) * 7; let n = 0; while (rows[n]?.some((o) => Math.abs(o - x) < 12)) n++; (rows[n] ??= []).push(x); return [x, 88 - n * 15]; });
  });

  function draw() {
    const s = now(), X = (v) => 20 + (v - s.from) / (s.to - s.from) * 320, n = s.list.length, bins = Math.round((s.to - s.from) / s.step), all = Array(bins).fill(0), out = Array(bins).fill(0);
    svg.set(head, {}, ['points in a test, two groups', 'points in a test, three groups', 'came to an appointment?'][set]);
    for (const e of answers) svg.show(e, !!s.yes);
    svg.set(side, {}, s.now.every((v, i) => v === s.labels[i]) ? 'real labels' : 'mixed labels');
    COLORS.forEach((_, g) => {
      svg.set(people[g], { d: places[set].map(([x, y], i) => (s.now[i] === g ? shape(g, x, y) : '')).join('') || null });
      const mine = s.values.filter((_, i) => s.now[i] === g);
      svg.set(means[g], { d: mine.length && !s.yes ? `M${round(180 + (sum(mine) / mine.length - 52) * 7, 1)} 100v13` : null });
    });
    for (const v of s.list) { const k = Math.floor((v - s.from) / s.step); if (k >= 0 && k < bins) { all[k]++; if (far(s, v)) out[k]++; } }
    // The height is a share, so that heap and curve can be compared. With few mixes each has the height of one in a hundred.
    const share = (a, b) => (s.curve ? s.curve((a + b) / 2) * (b - a) : 2 * (below(Math.sqrt(b)) - below(Math.sqrt(a)))), most = Math.max(...Array.from({ length: bins }, (_, k) => share(s.from + k * s.step, s.from + (k + 1) * s.step)));
    const scale = HIGH * 0.9 / most / Math.max(n, 100), wide = 320 / bins, bar = (k, a, b) => `M${round(20 + k * wide + 0.5, 1)} ${round(Math.max(FLOOR - HIGH - 14, FLOOR - a * scale), 1)}v${-round(Math.min(b * scale, HIGH), 1)}h${round(wide - 1, 1)}v${round(Math.min(b * scale, HIGH), 1)}Z`;
    svg.set(heap, { d: all.map((v, k) => (v - out[k] ? bar(k, 0, v - out[k]) : '')).join('') || null });
    svg.set(rare, { d: out.map((v, k) => (v ? bar(k, all[k] - v, v) : '')).join('') || null });
    const top = (v) => round(FLOOR - v / most * HIGH * 0.9, 1);
    svg.set(curve, { d: s.curve ? Array.from({ length: 61 }, (_, k) => { const v = s.from + (s.to - s.from) * k / 60; return `${k ? 'L' : 'M'}${round(X(v), 1)} ${top(s.curve(v) * s.step)}`; }).join('')
      : Array.from({ length: bins }, (_, k) => `${k ? 'V' : 'M20 '}${top(share(k * s.step, (k + 1) * s.step))}H${round(20 + (k + 1) * wide, 1)}`).join('') });
    svg.set(truth, { d: (s.two ? [s.real, -s.real] : [s.real]).map((v) => `M${round(X(v), 1)} ${FLOOR}v-62`).join('') });
    svg.set(word, { x: X(s.real) + 6, y: FLOOR - 52 }, 'real');
    const at = s.list.at(-1), mixed = at !== undefined && !s.now.every((v, i) => v === s.labels[i]);
    svg.show(mark, mixed);
    if (mixed) { const x = round(limit(X(at), 14, 346), 1); svg.set(mark, { d: `M${x} ${FLOOR + 1}l5 8h-10Z` }); }
    ticks.clear();
    for (let v = Math.ceil(s.from / s.tick) * s.tick; v <= s.to; v += s.tick) ticks.add('text', { x: X(v), y: FLOOR + 23, class: 'middle' }, say(v));
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = now(), n = s.list.length, k = s.list.filter((v) => far(s, v)).length; return `$${s.name}$ ${is(s.real, 1)} | as far or farther: [c:${k} of ${n}] | by formula: $p$ ${is(s.p, 3)}`; });

  // The pad takes the finger: every few millimeters of rubbing mix the labels once more. With a keyboard, Enter does.
  const pad = make('div'), one = () => { todo = 0; shuffle(); stage.update(); };
  pad.tabIndex = 0;
  pad.setAttribute('role', 'button');
  pad.setAttribute('aria-label', 'The people. Rub over them, or press Enter, to mix the labels');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:pointer;border-radius:12px;left:${6 / W * 100}%;top:${BAND[0] / H * 100}%;width:${(W - 12) / W * 100}%;height:${(BAND[1] - BAND[0]) / H * 100}%`;
  stage.box.append(pad);
  let finger = null, last = null, way = 0;
  pad.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ } last = stage.place(e); way = 0; stage.held = true; });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger) return;
    const to = stage.place(e);
    way += Math.hypot(to[0] - last[0], to[1] - last[1]);
    last = to;
    if (way >= RUB) { way = 0; one(); }
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); one(); } });

  const motion = stage.motion((s) => { for (let k = Math.min(todo, Math.ceil(MANY * s / 2)); k > 0; k--, todo--) shuffle(); if (!todo) motion.rest(); stage.update(); }, { go: false });
  const many = () => { todo += MANY; if (stage.calm) { for (; todo; todo--) shuffle(); } else motion.go(); };
  stage.choice({ label: 'Which test', options: ['2 groups', '3 groups', 'table'], get: () => set, set: (v) => { if (v !== set) { set = v; todo = 0; } } });
  stage.buttons([[`Mix ${MANY} times`, many], ['Real labels', () => { todo = 0; now().now = [...now().labels]; }]]);
  const full = (k) => () => set === k && !todo && !stage.held && SETS[k].list.length >= MANY, fill = (k) => () => { set = k; todo = 0; while (SETS[k].list.length < MANY) shuffle(); stage.update(); };
  const show = (name) => async (film) => { if (name) await film.press(name, 0.9); await film.press(`Mix ${MANY} times`, 2.5); };
  return {
    checks: { rub: () => set === 0 && !stage.held && SETS[0].list.length >= 5, many: full(0), three: full(1), table: full(2) },
    solve: { rub: () => { for (let k = 0; k < 6; k++) shuffle(); stage.update(); }, many: fill(0), three: fill(1), table: fill(2) },
    film: {
      rub: async (film) => { await film.move([70, 72], [300, 72], 1.1); await film.move([300, 76], [80, 76], 1.1); },
      many: show(null), three: show('3 groups'), table: show('table'),
    },
  };
});
