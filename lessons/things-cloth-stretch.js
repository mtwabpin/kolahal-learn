// Three strips pulled by the same hand: woven and cut along the thread, woven and cut on the slant, and knitted. A woven thread hardly gets longer, so a strip on the
// slant can only turn its threads at the crossings: with the angle g between them it is √(1 + cos g) long. A knitted loop keeps its yarn and changes its shape.
visual('things-cloth-stretch', (stage) => {
  const W = 360, H = 262, LX = 30, CY = 122, L0 = 168, W0 = 118, LOCK = 45 * Math.PI / 180, WAYS = ['Along', 'Slant', 'Knitted'];
  let way = 0, pull = 0, start = null;
  // A loop: x = w (t/2π) + 0.16 w sin 2t, y = a cos t. Its yarn stays as long as it was, and that gives the height.
  const CX = 8, RY = 5, w0 = L0 / CX, h0 = W0 / (RY + 0.55);
  const yarn = (w, a) => { let s = 0, px = 0, py = -a; for (let i = 1; i <= 60; i++) { const t = i / 60 * TAU, x = w * t / TAU + 0.16 * w * Math.sin(2 * t), y = -a * Math.cos(t); s += Math.hypot(x - px, y - py); [px, py] = [x, y]; } return s; };
  const a0 = h0 * 0.78, LENGTH = yarn(w0, a0);
  const amp = (w) => { let lo = 1, hi = a0; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (yarn(w, m) > LENGTH) hi = m; else lo = m; } return (lo + hi) / 2; };
  /** How long and how wide the strip is, for this pull. */
  function sizes(p = pull, k = way) {
    if (k === 0) { const l = 1 + 0.04 * (1 - Math.exp(-5 * p)) / (1 - Math.exp(-5)); return { l, w: 1 - (l - 1) * 0.5 }; }
    if (k === 1) { const g = Math.PI / 2 - (Math.PI / 2 - LOCK) * (1 - Math.exp(-2.5 * p)) / (1 - Math.exp(-2.5)); return { l: Math.sqrt(1 + Math.cos(g)), w: Math.sqrt(1 - Math.cos(g)), g }; }
    const l = 1 + 0.6 * (1 - Math.exp(-2.5 * p)) / (1 - Math.exp(-2.5));
    return { l, w: amp(w0 * l) / a0 };
  }
  const svg = stage.svg(W, H, 'A strip of cloth, held on the left and pulled on the right');
  const ghost = svg.add('rect', { x: LX, y: CY - W0 / 2, width: L0, height: W0, class: 'f dashed' }), cloth = svg.group();
  svg.add('rect', { x: 12, y: CY - 74, width: 18, height: 148, rx: 5, class: 'f solid plain' });
  const jaw = svg.add('rect', { y: CY - 74, width: 18, height: 148, rx: 5, class: 'f solid plain' });
  const arrow = svg.arrow('c bold'), halo = svg.add('circle', { r: 15, class: 'c halo' }), grip = svg.add('circle', { r: 9, class: 'c grip' });
  const along = svg.add('path', { class: 'd bold' }), word = svg.add('text', { class: 'd strong middle', y: 250 });
  const right = () => LX + L0 * sizes().l;
  function draw() {
    const { l, w } = sizes(), R = right(), top = CY - W0 / 2 * w, low = CY + W0 / 2 * w;
    cloth.clear();
    if (way === 2) {
      const cw = w0 * l, a = a0 * w, h = h0 * w, path = (r, c, from, to) => Array.from({ length: 13 }, (_, i) => { const t = (from + (to - from) * i / 12) * TAU; return `${round(LX + c * cw + cw * t / TAU + 0.16 * cw * Math.sin(2 * t), 1)} ${round(low - a * 1.05 - r * h + a * Math.cos(t), 1)}`; }).join('L');
      let feet = '';
      for (let r = 0; r < RY; r++) for (let c = 0; c < CX; c++) feet += `M${path(r, c, 0, 0.25)}M${path(r, c, 0.75, 1)}`;
      cloth.add('path', { d: feet, class: 'a', style: 'stroke-width:4' });
      for (let r = 0; r < RY; r++) { let d = ''; for (let c = 0; c < CX; c++) d += `M${path(r, c, 0.21, 0.79)}`; cloth.add('path', { d, style: 'stroke:var(--card);stroke-width:7' }); cloth.add('path', { d, class: 'a', style: 'stroke-width:4;stroke-linecap:round' }); }
    } else {
      // The threads as lines in the strip as it was cut, and then where the pull puts them.
      const lines = [[], []], PITCH = 14, put = ([x, y]) => `${round(LX + x * l, 1)} ${round(CY + (y - W0 / 2) * w, 1)}`;
      if (way === 0) {
        for (let y = PITCH / 2; y < W0; y += PITCH) lines[0].push([[0, y], [L0, y]]);
        for (let x = PITCH / 2; x < L0; x += PITCH) lines[1].push([[x, 0], [x, W0]]);
      } else {
        const gap = PITCH * Math.SQRT2;
        for (let c = gap / 2; c < L0 + W0; c += gap) { // x + y = c, and its mirror image
          const from = [Math.max(0, c - W0), Math.min(W0, c)], to = [Math.min(L0, c), Math.max(0, c - L0)];
          lines[0].push([from, to]);
          lines[1].push([[from[0], W0 - from[1]], [to[0], W0 - to[1]]]);
        }
      }
      const d = (list) => list.map(([p, q]) => `M${put(p)}L${put(q)}`).join('');
      cloth.add('path', { d: `M${put([0, 0])}L${put([L0, 0])}L${put([L0, W0])}L${put([0, W0])}Z`, class: 'f area plain' });
      cloth.add('path', { d: d(lines[1]), class: 'b', style: 'stroke-width:6' });
      cloth.add('path', { d: d(lines[0]), class: 'a', style: 'stroke-width:6' });
    }
    svg.set(jaw, { x: R });
    for (const e of [halo, grip]) svg.set(e, { cx: R + 9, cy: CY });
    arrow.to(R + 9, 26, R + 9 + pull * 38, 26);
    svg.set(along, { d: `M${LX} 210v12M${LX} 216H${round(R, 1)}M${round(R, 1)} 210v12` });
    svg.set(word, { x: (LX + R) / 2, y: 242 }, l < 1.005 ? 'as it was cut' : `${Math.round((l - 1) * 100)}% longer`);
  }
  const set = (v) => { pull = limit(round(v, 2), 0, 1); };
  stage.drawn(() => { if (!stage.held) start = null; draw(); });
  stage.numbers(() => { const { l, w } = sizes(); return `[c:Pull: ${Math.round(pull * 100)}%] | [d:${Math.round((l - 1) * 100)}% longer, ${Math.round((1 - w) * 100)}% narrower]`; });
  // The strip gives way more or less, and so the jaw may stay behind the finger.
  stage.handle({ at: () => [right() + 9, CY], way: 'sideways', to: (x) => { start ??= [x, pull]; set(start[1] + (x - start[0]) / 90); }, axes: [{ label: 'How hard the hand pulls, in percent of its most', min: 0, max: 100, step: 5, get: () => pull * 100, set: (v) => set(v / 100), say: (v) => `${Math.round(v)} percent, ${Math.round((sizes().l - 1) * 100)} percent longer` }] });
  stage.choice({ label: 'The strip', options: WAYS, get: () => way, set: (v) => { if (v !== way) { way = v; pull = 0; } } });
  const full = (k) => () => !stage.held && way === k && pull >= 0.95, solve = (k) => () => { way = k; pull = 1; stage.update(); };
  const film = (k) => async (f) => { if (way !== k) await f.press(WAYS[k], 0.3); await f.set(0, 100); await f.wait(0.5); };
  return { checks: { along: full(0), slant: full(1), knit: full(2) }, solve: { along: solve(0), slant: solve(1), knit: solve(2) }, film: { along: film(0), slant: film(1), knit: film(2) } };
});
