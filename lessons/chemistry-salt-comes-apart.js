// What happens when salt dissolves: a finger pulls ions out of a crystal. In water the molecules turn to the ion and
// surround it, and it stays away. In oil nothing holds it, and it goes back.
visual('chemistry-salt-comes-apart', (stage) => {
  const W = 360, H = 300, STEP = 37, HALF = 52.25 / 360 * TAU, NEAR = 46, MOST = 4;
  // ring: how far from an ion's center the oxygen of a water molecule is that touches it. room: how many are drawn around it.
  const KINDS = { Na: { r: 15, ring: 28, room: 5, color: 'b', text: 'Na⁺', name: 'Sodium' }, Cl: { r: 21, ring: 42, room: 6, color: 'd', text: 'Cl⁻', name: 'Chloride' } };
  const ions = Array.from({ length: 12 }, (_, i) => {
    const c = i % 4, r = Math.floor(i / 4), home = [28 + c * STEP, 198 + r * STEP];
    return { c, r, kind: KINDS[(c + r) % 2 ? 'Cl' : 'Na'], home, at: home, free: false, finger: false };
  });
  const HOMES = [[26, 7, 28], [50, 6, 74], [26, 7, 120], [212, 3, 164], [238, 3, 208], [212, 3, 252]].flatMap(([x, n, y]) => Array.from({ length: n }, (_, i) => [x + i * 50, y]));
  const waters = HOMES.map(([x, y], i) => ({ x, y, home: [x, y], turn: i * 2.4, rest: i * 2.4 }));
  let oil = false, wentBack = false;
  const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const neighbors = (i) => ions.filter((o) => !o.free && Math.abs(o.c - i.c) + Math.abs(o.r - i.r) === 1).length;

  /** The ions a finger can take: those in the liquid, and those at a corner of the crystal, not too near to each other. */
  function loose() {
    const free = ions.filter((i) => i.free), out = [];
    if (free.length < MOST) for (const i of ions) if (!i.free && neighbors(i) <= 2 && out.every((o) => away(o.home, i.home) > 50)) out.push(i);
    return [...free, ...out];
  }
  /** What a finger let go of: in oil it goes back to its place, in water only if it is still near. */
  function settle() {
    if (stage.held) return;
    for (const i of ions) {
      i.finger = false;
      if (i.free && (oil || away(i.at, i.home) < NEAR)) { if (oil && away(i.at, i.home) >= NEAR) wentBack = true; [i.free, i.at] = [false, i.home]; }
    }
  }
  /** One small step of all molecules to where they fit. Gives the longest way one of them went. */
  function relax() {
    const free = ions.filter((i) => i.free), before = waters.map((w) => [w.x, w.y]), taken = new Map();
    const push = (p, q, least, share) => {
      const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1, by = Math.max(0, least - d) * share;
      return [dx / d * by, dy / d * by];
    };
    // Ions that nobody holds leave each other and the crystal room for their water.
    for (const i of free) {
      if (i.finger) continue;
      let [x, y] = i.at;
      for (const o of ions) if (o !== i) { const [a, b] = push([x, y], o.at, o.free ? i.kind.ring + o.kind.ring + 8 : i.kind.ring + o.kind.r + 10, 0.2); x += a; y += b; }
      const edge = i.kind.ring + 14;
      i.at = [limit(x, edge, W - edge), limit(y, edge, H - edge)];
    }
    if (!oil) for (const i of free) {
      const list = waters.filter((w) => !taken.has(w)).sort((a, b) => away([a.x, a.y], i.at) - away([b.x, b.y], i.at)).slice(0, i.kind.room);
      for (const w of list) taken.set(w, i);
    }
    waters.forEach((w, k) => {
      let [x, y] = [w.x, w.y];
      const ion = taken.get(w);
      if (ion) { const d = away([x, y], ion.at) || 1, by = (ion.kind.ring - d) * 0.25; x += (x - ion.at[0]) / d * by; y += (y - ion.at[1]) / d * by; }
      else { x += (w.home[0] - x) * 0.03; y += (w.home[1] - y) * 0.03; }
      for (const i of ions) if (i !== ion) { const [a, b] = push([x, y], i.at, i.kind.ring + (i.free && !oil ? 22 : 4), 0.3); x += a; y += b; }
      waters.forEach((o, n) => { if (n !== k) { const [a, b] = push([x, y], [o.x, o.y], 32, 0.3); x += a; y += b; } });
      [w.x, w.y] = [limit(x, 16, W - 16), limit(y, 16, H - 16)];
      // The oxygen turns to a plus, a hydrogen to a minus.
      const next = ion ?? ions.find((i) => away([w.x, w.y], i.at) < i.kind.ring + 12);
      let goal = w.rest;
      if (next && !oil) {
        const to = Math.atan2(next.at[1] - w.y, next.at[0] - w.x);
        goal = next.kind === KINDS.Na ? to + Math.PI : [to - HALF, to + HALF].sort((a, b) => Math.cos(b - w.turn) - Math.cos(a - w.turn))[0];
      }
      w.turn += Math.atan2(Math.sin(goal - w.turn), Math.cos(goal - w.turn)) * 0.2;
    });
    return Math.max(...waters.map((w, k) => away([w.x, w.y], before[k])));
  }

  const svg = stage.svg(W, H, 'A crystal of salt in the lower left, in a liquid of many molecules');
  const liquid = svg.group(), salt = svg.group();
  function draw() {
    settle();
    if (stage.calm) for (let k = 0; k < 250; k++) relax();
    else motion?.go();
    paint();
  }
  function paint() {
    liquid.clear();
    salt.clear();
    waters.forEach((w, k) => {
      if (oil) {
        // Every second one, as a chain: these molecules are longer.
        if (k % 2) return;
        const p = [-2, -1, 0, 1, 2].map((n) => { const a = n * 9, b = n % 2 ? 5 : -5; return `${round(w.x + a * Math.cos(w.rest) - b * Math.sin(w.rest), 1)} ${round(w.y + a * Math.sin(w.rest) + b * Math.cos(w.rest), 1)}`; });
        liquid.add('path', { d: `M${p.join('L')}`, class: 'f heavy' });
        return;
      }
      for (const s of [-1, 1]) {
        const x = w.x + 12.5 * Math.cos(w.turn + s * HALF), y = w.y + 12.5 * Math.sin(w.turn + s * HALF);
        liquid.add('circle', { cx: x, cy: y, r: 6.5, class: 'c dot', style: 'stroke-width:1' });
        liquid.add('path', { d: `M${round(x - 3, 1)} ${round(y, 1)}h6m-3 -3v6`, style: 'stroke:var(--card);stroke-width:1.6' });
      }
      liquid.add('circle', { cx: w.x, cy: w.y, r: 10, class: 'a dot', style: 'stroke-width:1' });
      liquid.add('path', { d: `M${round(w.x - 4, 1)} ${round(w.y, 1)}h8`, style: 'stroke:var(--card);stroke-width:2' });
    });
    const can = loose();
    for (const i of [...ions].sort((a, b) => a.free - b.free)) {
      const [cx, cy] = i.at;
      if (can.includes(i)) salt.add('circle', { cx, cy, r: i.kind.r + 4, class: `${i.kind.color} halo` });
      salt.add('circle', { cx, cy, r: i.kind.r, class: `${i.kind.color} dot` });
      salt.add('text', { x: cx, y: cy + 4.5, class: 'middle on', style: 'font-size:12px' }, i.kind.text);
    }
  }
  let motion = null;
  motion = stage.motion(() => {
    let far = 0;
    for (let k = 0; k < 3; k++) far = Math.max(far, relax());
    paint();
    for (const again of places) again();
    if (far < 0.03 && !stage.held) motion.rest();
  }, { go: false, held: false });
  for (let k = 0; k < 250; k++) relax();
  // The handles follow ions that make room by themselves.
  const places = [];
  stage.drawn(draw);
  const handles = ions.map((i, n) => {
    const to = (x, y) => { i.free = true; i.finger = stage.held; i.at = [limit(x, i.kind.r, W - i.kind.r), limit(y, i.kind.r, H - i.kind.r)]; };
    const handle = stage.handle({
      at: () => i.at, to,
      axes: [
        { label: `${i.kind.name} ion ${n + 1}: from left to right`, min: 0, max: W, step: 60, get: () => i.at[0], set: (v) => to(v, i.at[1]) },
        { label: `${i.kind.name} ion ${n + 1}: from top to bottom`, min: 0, max: H, step: 60, get: () => i.at[1], set: (v) => to(i.at[0], v) },
      ],
    });
    places.push(stage.again.at(-1));
    return handle;
  });
  const shown = () => { const can = loose(); handles.forEach((h, k) => h.show(can.includes(ions[k]))); };
  stage.again.push(shown);
  shown();
  const free = (kind) => ions.filter((i) => i.free && i.kind === KINDS[kind]).length;
  stage.numbers(() => (oil ? `in the oil: **${free('Na') + free('Cl')}** ions${wentBack ? ' | it went back' : ''}` : `in the water: [b:Na⁺] **${free('Na')}** | [d:Cl⁻] **${free('Cl')}**`));
  const reset = () => { wentBack = false; for (const i of ions) [i.free, i.finger, i.at] = [false, false, i.home]; };
  stage.choice({ label: 'The liquid', options: ['Water', 'Oil'], get: () => Number(oil), set: (v) => { oil = v === 1; reset(); } });
  stage.buttons([['Whole crystal', reset]]);
  const pull = (inOil, k, at) => () => { if (oil !== inOil) { oil = inOil; reset(); } Object.assign(ions[k], { free: true, at }); stage.update(); };
  return {
    checks: { sodium: () => !oil && !stage.held && free('Na') > 0, chloride: () => !oil && !stage.held && free('Cl') > 0, oil: () => oil && wentBack },
    solve: { sodium: pull(false, 0, [80, 90]), chloride: pull(false, 3, [250, 120]), oil: pull(true, 3, [250, 120]) },
    film: { oil: async (film) => { await film.press('Oil'); await film.move(ions[3].at, [250, 120]); await film.wait(0.5); } },
  };
});
