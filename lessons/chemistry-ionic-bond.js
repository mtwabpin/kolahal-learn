// The ionic bond: a finger takes an electron from a metal to a nonmetal. Both are charged then, and once no electron
// is over and no place is empty, they are pulled together.
visual('chemistry-ionic-bond', (stage) => {
  const PAIRS = [
    { metal: ['Na', 'Sodium', 1], other: ['Cl', 'Chlorine', 1] },
    { metal: ['Mg', 'Magnesium', 2], other: ['Cl', 'Chlorine', 1] },
    { metal: ['Na', 'Sodium', 1], other: ['O', 'Oxygen', 2] },
  ];
  const W = 360, H = 284, CORE = 26, SHELL = 46, TOUCH = 80, LOW = '₀₁₂₃₄', HIGH = ['', '', '²'];
  let pair = 0, metals = 1, others = 1, near = 0;
  // Each outer electron of a metal: from which atom (0 or 1), and at which it is: null at its own, or the place of a nonmetal.
  const electrons = [0, 1].flatMap((home) => [0, 1].map((k) => ({ home, k, at: null, finger: null })));

  const gives = () => PAIRS[pair].metal[2], takes = () => PAIRS[pair].other[2];
  const here = () => electrons.filter((e) => e.home < metals && e.k < gives());
  const took = (i) => here().filter((e) => e.at === i).length;
  const gave = (i) => here().filter((e) => e.home === i && e.at !== null).length;
  const over = () => here().filter((e) => e.at === null).length;
  const empty = () => others * takes() - (here().length - over());
  const fits = () => over() === 0 && empty() === 0;

  /** Where the atoms are: apart at first, and touching when [near] is 1. */
  function places() {
    const rows = (n) => (n === 1 ? [H / 2] : [72, H - 72]), d = TOUCH / Math.SQRT2, t = near * near;
    const close = metals === others ? [rows(metals).map((y) => [137, y]), rows(others).map((y) => [137 + TOUCH, y])]
      : metals < others ? [[[150, H / 2]], [-d, d].map((v) => [150 + d, H / 2 + v])] : [[-d, d].map((v) => [205 - d, H / 2 + v]), [[205, H / 2]]];
    const mix = (x, list, to) => list.map((y, i) => [x + (to[i][0] - x) * t, y + (to[i][1] - y) * t]);
    return { metal: mix(80, rows(metals), close[0]), other: mix(280, rows(others), close[1]) };
  }
  const around = ([x, y], a) => [x + SHELL * Math.cos(a), y + SHELL * Math.sin(a)];
  const homeAngle = (k) => (gives() === 1 ? 0 : k ? Math.PI / 4 : -Math.PI / 4);
  /** The angles of a nonmetal's places that are empty at first. */
  const gaps = () => (takes() === 1 ? [Math.PI] : [Math.PI * 0.75, Math.PI * 1.25]);
  function spot(e) {
    if (e.finger && stage.held) return e.finger;
    const at = places();
    if (e.at === null) return around(at.metal[e.home], homeAngle(e.k));
    const same = here().filter((o) => o.at === e.at);
    // One of two goes to the place on its own side.
    const i = takes() === 1 ? 0 : same.length > 1 ? same.indexOf(e) : e.home ? 0 : 1;
    return around(at.other[e.at], gaps()[takes() === 1 ? 0 : same.length > 1 ? 1 - i : i]);
  }
  /** An electron under a finger belongs to the nearest atom that has room for it. */
  function belong(e, x, y) {
    const at = places(), away = ([a, b]) => Math.hypot(a - x, b - y);
    let best = null, far = away(at.metal[e.home]);
    at.other.forEach((p, i) => { if (away(p) < far && (e.at === i || took(i) < takes())) [best, far] = [i, away(p)]; });
    [e.at, e.finger] = [best, [limit(x, 8, W - 8), limit(y, 8, H - 8)]];
  }

  const svg = stage.svg(W, H, 'Atoms of a metal on the left and of a nonmetal on the right, with their outer electrons');
  const scene = svg.group();
  const ion = (symbol, charge) => symbol + (charge ? HIGH[Math.abs(charge)] + (charge > 0 ? '⁺' : '⁻') : '');
  function arrow([x, y], [a, b], from) {
    const d = Math.hypot(a - x, b - y), [u, v] = [(a - x) / d, (b - y) / d], p = [x + u * from, y + v * from], q = [p[0] + u * 20, p[1] + v * 20];
    scene.add('path', { class: 'e bold', d: `M${p}L${q}M${q[0] - 7 * u - 5 * v} ${q[1] - 7 * v + 5 * u}L${q}L${q[0] - 7 * u + 5 * v} ${q[1] - 7 * v - 5 * u}` });
  }
  let motion = null;
  function draw() {
    const goal = fits() ? 1 : 0;
    if (stage.calm) near = goal;
    else if (near !== goal && motion && !motion.on) motion.go();
    const at = places(), { metal, other } = PAIRS[pair];
    scene.clear();
    if (near < 0.7) {
      at.metal.forEach((m, i) => at.other.forEach((o, k) => {
        if (gave(i) && took(k)) { arrow(m, o, gave(i) === gives() ? CORE + 6 : SHELL + 8); arrow(o, m, SHELL + 8); }
      }));
    }
    at.metal.forEach(([cx, cy], i) => {
      if (gave(i) < gives()) scene.add('circle', { cx, cy, r: SHELL, class: 'b' });
      scene.add('circle', { cx, cy, r: CORE, class: 'b area' });
      scene.add('text', { x: cx, y: cy + 5, class: 'b strong middle', style: 'stroke:none' }, ion(metal[0], gave(i)));
    });
    at.other.forEach((p, i) => {
      scene.add('circle', { cx: p[0], cy: p[1], r: SHELL, class: 'd area' });
      scene.add('text', { x: p[0], y: p[1] + 5, class: 'd strong middle', style: 'stroke:none' }, ion(other[0], -took(i)));
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, gap = gaps().some((g) => Math.abs(g - a) < 0.01), [cx, cy] = around(p, a);
        if (gap) scene.add('circle', { cx, cy, r: 7, class: 'a', style: 'fill:var(--card);stroke-dasharray:2.5 3.5' });
        else scene.add('circle', { cx, cy, r: 6, class: 'f dot' });
      }
    });
    for (const e of here()) {
      const [cx, cy] = spot(e);
      if (e.at === null || (stage.held && e.finger)) scene.add('circle', { cx, cy, r: 14, class: 'a halo' });
      scene.add('circle', { cx, cy, r: 8, class: 'a grip' });
    }
    if (!stage.held) for (const e of electrons) e.finger = null;
  }
  motion = stage.motion((s) => {
    const goal = fits() ? 1 : 0;
    near = goal ? Math.min(1, near + s * 1.4) : Math.max(0, near - s * 2.5);
    if (near === goal) motion.rest();
    stage.update();
  }, { go: false });
  stage.drawn(draw);

  const handles = electrons.map((e, i) => stage.handle({
    at: () => (here().includes(e) ? spot(e) : [0, 0]), to: (x, y) => belong(e, x, y),
    axes: [{
      label: `Electron ${i + 1}: which atom has it`, min: 0, max: 2, step: 1, get: () => (e.at === null ? 0 : e.at + 1),
      set: (v) => { if (v === 0) e.at = null; else if (v <= others && took(v - 1) < takes()) e.at = v - 1; },
      say: (v) => (v ? `${PAIRS[pair].other[1]} ${v}` : PAIRS[pair].metal[1]),
    }],
  }));
  const shown = () => handles.forEach((h, i) => h.show(here().includes(electrons[i])));
  stage.again.push(shown);
  shown();

  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  stage.numbers(() => {
    if (!fits()) return `[a:${many(over(), 'electron')} over] | ${many(empty(), 'empty place')}`;
    // As few of each as the formula says: two times NaCl is NaCl too.
    const { metal, other } = PAIRS[pair], times = metals === others ? metals : 1, m = metals / times, o = others / times;
    const sum = [...Array(metals).fill(`+${gives()}`), ...Array(others).fill(`−${takes()}`)].join(' ');
    return `**${times > 1 ? `${times} ` : ''}${metal[0]}${m > 1 ? LOW[m] : ''}${other[0]}${o > 1 ? LOW[o] : ''}** | charges: ${sum} = 0`;
  });
  const reset = (p, m, o) => { [pair, metals, others, near] = [p, m, o, 0]; for (const e of electrons) [e.at, e.finger] = [null, null]; };
  stage.choice({ label: 'Which atoms', options: ['Na, Cl', 'Mg, Cl', 'Na, O'], get: () => pair, set: (i) => reset(i, 1, 1) });
  stage.stepper({ label: 'Metal atoms', color: 'b', min: 1, max: 2, get: () => metals, set: (v) => { for (const e of electrons) if (e.home >= v) e.at = null; metals = v; near = 0; } });
  stage.stepper({ label: 'Nonmetal atoms', color: 'd', min: 1, max: 2, get: () => others, set: (v) => { for (const e of electrons) if (e.at !== null && e.at >= v) e.at = null; others = v; near = 0; } });

  const fill = (p, m, o, at) => () => { reset(p, m, o); here().forEach((e, i) => { e.at = at[i]; }); stage.update(); };
  return {
    checks: { salt: () => pair === 0 && fits() && !stage.held, magnesium: () => pair === 1 && fits() && !stage.held, oxide: () => pair === 2 && fits() && !stage.held },
    solve: { salt: fill(0, 1, 1, [0]), magnesium: fill(1, 1, 2, [0, 1]), oxide: fill(2, 2, 1, [0, 0]) },
  };
});
