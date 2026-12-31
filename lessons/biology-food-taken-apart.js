// Digestion: a bite is dragged through the body, from the mouth to the end. Beside it, what its large molecules look like at
// that place: chains that are cut into pieces, and pieces that go through the wall of the gut into the blood.
visual('biology-food-taken-apart', (stage) => {
  const W = 360, H = 322;
  const PARTS = [
    { name: 'Mouth', d: 'M40 24H76Q88 24 88 38', wide: 15, hours: [0, 0.02], words: ['Teeth crush the bite. Spit', 'starts to cut starch.'] },
    { name: 'Gullet', d: 'M88 38V104', wide: 10, hours: [0.02, 0.03], words: ['Muscles push the bite', 'down. Little is cut here.'] },
    { name: 'Stomach', d: 'M88 104C90 116 122 112 122 136C122 158 96 160 84 160', wide: 34, hours: [0.03, 3], words: ['Acid and an enzyme cut', 'protein into shorter chains.'] },
    { name: 'Small intestine', d: 'M84 160Q74 162 74 176V194Q74 204 84 204H122a9 9 0 0 1 0 18H60a9 9 0 0 0 0 18H122a9 9 0 0 1 0 18H40', wide: 11, hours: [3, 8], words: ['All is cut into small pieces.', 'They go into the blood.'] },
    { name: 'Large intestine', d: 'M40 258Q22 258 22 242V196Q22 180 38 180H140Q156 180 156 196V270Q156 288 138 288H104Q90 288 90 302V314', wide: 18, hours: [8, 36], words: ['Takes water back. Fiber', 'and other remains leave.'] },
  ];
  let at = 0, smooth = 0;

  const svg = stage.svg(W, H, 'The way of food through the body, and its molecules at the place of the bite');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('path', { d: 'M28 38C22 4 100 -6 108 26C110 46 100 52 104 66C112 78 168 74 168 120V318M66 50C70 62 70 68 60 74C20 80 6 90 6 120V318', class: 'f', style: 'stroke-opacity:.45' });
  // The tubes, the small intestine under the large one that crosses it.
  let sum = 0;
  for (const p of PARTS) {
    svg.add('path', { d: p.d, class: 'e', style: `stroke-width:${p.wide + 3.5};stroke-linecap:${p.wide > 30 ? 'round' : 'butt'}` });
    p.line = svg.add('path', { d: p.d, style: `stroke:color-mix(in srgb, var(--accent) 18%, var(--card));stroke-width:${p.wide}` });
    p.long = p.line.getTotalLength();
    p.from = sum;
    sum += p.long;
  }
  const ALL = sum;
  /** The part at a distance along the way, and how far through it, 0 to 1. */
  function part(s) { const p = PARTS.findLast((q) => s >= q.from); return [p, limit((s - p.from) / p.long, 0, 1)]; }
  const place = (s) => { const [p, t] = part(s), q = p.line.getPointAtLength(t * p.long); return [q.x, q.y]; };
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), bite = svg.add('circle', { r: 8, class: 'd grip' });

  // ---- What the molecules are like ----

  /** How far each cut has gone at a place, 0 to 1: starch, protein, fat, and how much has gone through the wall. */
  function state(s) {
    const [p, t] = part(s), k = PARTS.indexOf(p), past = (i, a, b) => (k > i ? 1 : k < i ? 0 : limit((t - a) / (b - a), 0, 1));
    return {
      starch: 0.4 * past(0, 0.3, 1) + 0.6 * past(3, 0.04, 0.2), protein: 0.4 * past(2, 0.25, 0.6) + 0.6 * past(3, 0.06, 0.22), fat: past(3, 0.1, 0.26),
      taken: past(3, 0.3, 0.92),
    };
  }
  const BOX = { x: 180, y: 6, w: 174, h: 236 }, WALL = 172;
  svg.add('rect', { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, rx: 14, class: 'f', style: 'stroke-opacity:.6' });
  const id = `gut${Math.random().toString(36).slice(2)}`;
  svg.add('clipPath', { id }).append(svg.add('rect', { x: BOX.x + 1, y: BOX.y + 1, width: BOX.w - 2, height: BOX.h - 2, rx: 13 }));
  const lens = svg.group({ 'clip-path': `url(#${id})` });
  const wall = lens.add('path', { class: 'e', style: mix(24) });
  const vein = lens.group();
  vein.add('rect', { x: 170, y: 198, width: 194, height: 40, class: 'c', style: mix(18) });
  const inside = lens.group();
  const blood = svg.add('text', { x: 348, y: 192, class: 'c end' }, 'blood');
  const title = svg.add('text', { x: 180, y: 264, class: 'strong' }), lines = [0, 1].map((n) => svg.add('text', { x: 180, y: 284 + n * 18, style: 'fill:var(--text)' }));

  // Where each piece is in its chain, and where it goes when it is free. Pieces 0 to 5 are sugar, 6 to 11 amino acids, 12 to 17 of fat.
  const pieces = [];
  for (let i = 0; i < 6; i++) pieces.push({ kind: 'b', home: [204 + i * 19, 34 + 5 * Math.sin(i * 1.6)], free: [200 + (i * 53) % 142, 24 + (i * 29) % 34] });
  for (let i = 0; i < 6; i++) pieces.push({ kind: 'a', home: [204 + i * 19, 76 + 5 * Math.cos(i * 1.8)], free: [208 + (i * 61) % 138, 66 + (i * 19) % 26] });
  for (let i = 0; i < 6; i++) pieces.push({ kind: 'c', home: [i < 3 ? 204 : 284, 104 + (i % 3) * 9], free: [204 + (i * 27) % 120, 102 + (i * 13) % 30] });
  // The order in which they go through the wall: mixed.
  const turn = pieces.map((_, i) => (i * 7 + 3) % 18);

  function draw() {
    const s = state(at), [p] = part(at), k = PARTS.indexOf(p), small = k === 3;
    const [x, y] = place(at);
    svg.set(halo, { cx: x, cy: y });
    svg.set(bite, { cx: x, cy: y });
    svg.set(title, {}, p.name);
    lines.forEach((l, n) => svg.set(l, {}, small && smooth ? ['With so smooth a wall little', 'gets through it in time.'][n] : p.words[n]));
    // The wall: folds with folds on them in the small intestine.
    const folded = small && !smooth;
    let d = `M170 260V${WALL}`;
    if (folded) for (let i = 0; i < 9; i++) d += `h3C${174 + i * 21} ${WALL - 4} ${172 + i * 21} ${WALL - 27} ${181.5 + i * 21} ${WALL - 27}S${189 + i * 21} ${WALL - 4} ${188 + i * 21} ${WALL}H${191 + i * 21}`;
    svg.set(wall, { d: `${d}H366V260Z` });
    inside.clear();
    const gone = small || k > 3 ? s.taken * (smooth ? 1.2 : 18) : 0;
    const spots = pieces.map((q, i) => {
      const free = q.kind === 'b' ? s.starch : q.kind === 'a' ? s.protein : s.fat, apart = free > 0.99 ? 1 : 0;
      // Before the last cut a chain is in two parts, drawn a little apart.
      const shift = free > 0.3 && !apart && q.kind !== 'c' ? (i % 6 < 3 ? -7 : 9) : 0;
      const move = q.kind === 'c' ? free : limit((free - 0.4) / 0.6, 0, 1);
      const pos = [q.home[0] + shift + (q.free[0] - q.home[0] - shift) * move, q.home[1] + (q.free[1] - q.home[1]) * move];
      const through = limit(gone - turn[i], 0, 1);
      if (through > 0) { const to = q.kind === 'c' ? [188 + (i - 12) * 27, 228] : [190 + (i < 6 ? i * 2 : (i - 6) * 2 + 1) * 13.9, 209]; pos[0] += (to[0] - pos[0]) * through; pos[1] += (to[1] - pos[1]) * through; }
      return { pos, free, through, hidden: k > 3 && through >= 1, cut: apart || move > 0.02 };
    });
    // The bonds first, under the pieces.
    pieces.forEach((q, i) => {
      const a = spots[i], b = spots[i + 1];
      if (q.kind === 'c') return;
      if (i % 6 === 5 || !b || a.cut || (a.free > 0.3 && i % 6 === 2)) return;
      inside.add('path', { d: `M${a.pos.join(' ')}L${b.pos.join(' ')}`, class: q.kind, style: 'stroke-width:3' });
    });
    if (spots[12].free < 0.02) for (const i of [12, 15]) inside.add('path', { d: `M${pieces[i].home.join(' ')}V${pieces[i + 2].home[1]}`, class: 'c', style: 'stroke-width:5' });
    pieces.forEach((q, i) => {
      const { pos: [a, b], hidden } = spots[i];
      if (hidden) return;
      if (q.kind === 'b') inside.add('path', { d: `M${a + 7} ${b}l-3.5 6h-7l-3.5 -6l3.5 -6h7Z`, class: 'b solid', style: 'stroke-width:1' });
      else if (q.kind === 'a') inside.add('rect', { x: a - 5.5, y: b - 5.5, width: 11, height: 11, rx: 2, class: 'a solid' });
      else inside.add('path', { d: `M${a} ${b}q3.2 -5 6.4 0t6.4 0t6.4 0t6.4 0`, class: 'c', style: 'stroke-width:2.6' });
    });
    // Fiber, which nothing cuts.
    inside.add('path', { d: 'M196 146q10 -9 20 0t20 0t20 0t20 0t20 0t20 0', class: 'f', style: 'stroke-width:4', transform: folded ? 'translate(0 -4)' : null });
    svg.show(vein, small);
    svg.show(blood, small);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [p, t] = part(at), h = p.hours[0] + t * (p.hours[1] - p.hours[0]), taken = PARTS.indexOf(p) >= 3 ? limit(state(at).taken * (smooth ? 1.2 : 18), 0, 18) : 0;
    return `${h < 1 ? 'Eaten less than an hour ago' : `Eaten about **${say(h, 0)} h** ago`} | in the blood: **${Math.floor(taken + 1e-6)}** of 18`;
  });
  /** The place on the way nearest to the finger, looked for from where the bite is, so that it doesn't jump to another loop. */
  function drag(x, y) {
    const far = (s) => { const [a, b] = place(s); return Math.hypot(a - x, b - y); };
    for (let n = 0; n < 40; n++) {
      let best = at;
      for (let step = -14; step <= 14; step += 2) { const s = limit(at + step, 0, ALL); if (far(s) < far(best) - 1e-6) best = s; }
      if (best === at) return;
      at = best;
    }
  }
  const put = (v) => { at = limit(v, 0, 1) * ALL; };
  stage.handle({ at: () => place(at), to: drag, axes: [{ label: 'The bite, along its way', min: 0, max: 1, step: 0.01, get: () => at / ALL, set: put, say: () => part(at)[0].name }] });
  stage.slider({ label: 'Where the bite is', color: 'd', min: 0, max: 1, step: 0.005, get: () => at / ALL, set: put, say: () => part(at)[0].name });
  stage.choice({ label: 'The wall of the small intestine', options: ['Folded wall', 'Smooth wall'], get: () => smooth, set: (i) => { smooth = i; at = 0; } });
  const go = (i, k, t) => () => { smooth = i; at = PARTS[k].from + t * PARTS[k].long; stage.update(); };
  const past = (k) => at >= PARTS[k].from + 1;
  return {
    checks: {
      protein: () => !stage.held && part(at)[0] === PARTS[2] && state(at).protein > 0.3,
      taken: () => !smooth && part(at)[0] === PARTS[3] && state(at).taken > 0.98,
      smooth: () => smooth === 1 && past(4),
    },
    solve: { protein: go(0, 2, 0.65), taken: go(0, 3, 0.96), smooth: go(1, 4, 0.12) },
  };
});
