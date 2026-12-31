// How a disease spreads: one ill person in the middle, and around them a ring for each round of passing it on. A finger pulls the
// rings open. How many people each one meets, and how often it is passed on, are set below: together they are R.
visual('biology-reproduction-number', (stage) => {
  const W = 360, H = 318, CX = 180, CY = 159, RING = 30, LAST = 5;
  let meets = 4, share = 0.5, round_ = 2;

  // ---- Who gets it from whom ----

  const R = () => meets * share;
  /** How many fall ill in a round. It goes by the average, so 1.2 becomes 1 at first, and 2 some rounds later. */
  const ill = (n) => Math.round(R() ** n + 1e-9);
  /** The tree of everybody who is met: { round, ill, kids }. */
  function tree() {
    const root = { round: 0, ill: true, kids: [] };
    let last = [root];
    for (let n = 1; n <= LAST && last.length; n++) {
      const all = Math.min(ill(n), last.length * meets), next = [];
      last.forEach((p, k) => {
        const got = Math.floor((k + 1) * all / last.length) - Math.floor(k * all / last.length);
        for (let i = 0; i < meets; i++) {
          // Those who get it are spread evenly among those who are met.
          const it = { round: n, ill: Math.floor((i + 1) * got / meets) > Math.floor(i * got / meets), kids: [] };
          p.kids.push(it);
          if (it.ill) next.push(it);
        }
      });
      last = next;
    }
    return root;
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'One ill person in the middle, and rings of people who get the disease from one another');
  const rings = Array.from({ length: LAST }, (_, i) => svg.add('circle', { cx: CX, cy: CY, r: RING * (i + 1), class: 'grid' }));
  const stubs = svg.add('path', { class: 'f', style: 'stroke-opacity:.75' }), ways = svg.add('path', { class: 'c' });
  const well = svg.add('path', { class: 'f', style: 'fill:var(--card)' }), sick = svg.add('path', { class: 'c solid plain' });
  svg.add('path', { d: `M${CX} ${CY}H${CX + RING * LAST}`, class: 'e dashed' });
  const names = rings.map((_, i) => svg.add('text', { x: CX + RING * (i + 1) - 7, y: CY + 19, class: 'middle' }, i + 1));
  svg.add('text', { x: 350, y: CY + 39, class: 'end' }, 'round');
  const halo = svg.add('circle', { cy: CY, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'e grip' });
  const dot = (x, y, r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

  function draw() {
    const root = tree(), shown = round_;
    // How much of the circle each one needs: the ill ones by what comes after them, the others a little.
    const room = (p) => (p.w = p.kids.length && p.round < shown ? Math.max(p.ill ? 1 : 0.35, p.kids.reduce((s, k) => s + room(k), 0)) : p.ill ? 1 : 0.35);
    room(root);
    let a = '', b = '', c = dot(CX, CY, 9), d = '';
    const place = (p, from, to, x, y) => {
      // One with little beside it keeps its people near, instead of all around.
      if (p.round) { const mid = (from + to) / 2, half = Math.min((to - from) / 2, p.kids.filter((k) => k.ill).length > 1 ? 1.4 : 0.8); [from, to] = [mid - half, mid + half]; }
      let at = from;
      for (const k of p.kids) {
        const end = at + (to - from) * k.w / p.w, turn = (at + end) / 2, far = RING * (k.ill ? k.round : k.round - 0.38), [u, v] = [CX + far * Math.cos(turn), CY + far * Math.sin(turn)];
        at = end;
        if (k.round > shown) continue;
        const size = [0, 7, 6, 5, 4, 3][k.round];
        if (k.ill) { b += `M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`; c += dot(u, v, size); place(k, at - (to - from) * k.w / p.w, end, u, v); } else { a += `M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`; if (k.round < 5) d += dot(u, v, size * 0.62); }
      }
    };
    // A gap at the right is left for the handle.
    place(root, 0.75, TAU - 0.22, CX, CY);
    svg.set(stubs, { d: a });
    svg.set(ways, { d: b });
    svg.set(sick, { d: c });
    svg.set(well, { d });
    rings.forEach((r, i) => svg.set(r, { style: i < shown ? 'stroke-opacity:1' : 'stroke-opacity:.45' }));
    names.forEach((t, i) => svg.set(t, { class: `${i + 1 === shown ? 'e strong' : ''} middle` }));
    for (const e of [halo, grip]) svg.set(e, { cx: CX + RING * shown });
  }
  stage.drawn(draw);
  const total = () => { let s = 0; for (let n = 0; n <= round_; n++) s += ill(n); return s; };
  stage.numbers(() => `$\\a{${meets}} \\cdot \\b{${say(share * 100)}\\%} = \\e{${say(R(), 1)}} = \\e{R}$ | [c:ill] in round ${round_}: **${ill(round_)}** | in all: **${total()}**`);
  const setRound = (v) => { round_ = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [CX + RING * round_, CY], way: 'sideways', to: (x) => setRound((x - CX) / RING), axes: [{ label: 'Round', min: 0, max: LAST, step: 1, get: () => round_, set: setRound }] });
  stage.stepper({ label: 'People each one meets', color: 'a', min: 1, max: 6, get: () => meets, set: (v) => { meets = v; } });
  stage.slider({ label: 'How many of them get it', color: 'b', min: 10, max: 50, step: 10, get: () => share * 100, set: (v) => { share = v / 100; }, say: (v) => `${say(v)}%` });
  const go = (m, s, r) => () => { [meets, share, round_] = [m, s, r]; stage.update(); };
  const near = (v) => Math.abs(R() - v) < 0.001;
  return {
    checks: { grow: () => near(2) && round_ === LAST, same: () => near(1) && round_ >= 4, end: () => round_ === LAST && R() < 0.95 && ill(LAST) === 0 },
    solve: { grow: go(4, 0.5, LAST), same: go(2, 0.5, LAST), end: go(2, 0.4, LAST) },
  };
});
