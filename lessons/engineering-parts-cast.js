// A casting in sand, cut open. A crust grows inward from all walls, and what is liquid last gets the hole that is left by the shrinking.
visual('engineering-parts-cast', (stage) => {
  // Units are mm. The part hangs below the line TOP: a plate with a thick block in it. The riser stands on the plate.
  const TOP = 146, LOW = 178, L = 24, R = 336, B = [204, 276], DEEP = 218, TALL = 112, SHRINK = 0.06;
  let riser = 76, wide = 40, time = 0;
  const outline = () => [[L, TOP], [riser - wide / 2, TOP], [riser - wide / 2, TOP - TALL], [riser + wide / 2, TOP - TALL], [riser + wide / 2, TOP], [R, TOP], [R, LOW], [B[1], LOW], [B[1], DEEP], [B[0], DEEP], [B[0], LOW], [L, LOW]];
  const into = (x, y) => (y > TOP - TALL && y < TOP && Math.abs(x - riser) < wide / 2) || (x > L && x < R && y >= TOP && y < LOW) || (x > B[0] && x < B[1] && y >= LOW && y < DEEP);
  /** The places that are liquid last, each with the area of the hole there: pieces of liquid that are cut off from the rest, level by level. */
  let key = '', known = null;
  function freeze() {
    if (key === `${riser} ${wide}`) return known;
    key = `${riser} ${wide}`;
    const S = 3, cols = 120, rows = 74, far = new Float32Array(cols * rows), p = outline();
    let most = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * S, y = (r + 0.5) * S;
      if (!into(x, y)) continue;
      let least = 1e9;
      p.forEach(([a, b], i) => { const [u, v] = p[(i + 1) % p.length]; least = Math.min(least, Math.hypot(x - limit(x, Math.min(a, u), Math.max(a, u)), y - limit(y, Math.min(b, v), Math.max(b, v)))); });
      far[r * cols + c] = least;
      most = Math.max(most, least);
    }
    const pieces = (level, from) => {
      const seen = new Set(), out = [];
      for (const i of from) {
        if (far[i] <= level || seen.has(i)) continue;
        const piece = [i], open = [i];
        seen.add(i);
        while (open.length) { const j = open.pop(); for (const n of [j - 1, j + 1, j - cols, j + cols]) if (far[n] > level && !seen.has(n)) { seen.add(n); piece.push(n); open.push(n); } }
        out.push(piece);
      }
      return out;
    };
    const holes = [], deepest = (q) => q.reduce((m, i) => Math.max(m, far[i]), 0);
    const walk = (piece, level, area) => {
      const next = pieces(level + 1, piece).filter((q) => deepest(q) > level + 3);
      if (!next.length) {
        const top = deepest(piece), last = piece.filter((i) => far[i] > top - 1);
        holes.push({ x: last.reduce((s, i) => s + (i % cols + 0.5) * S, 0) / last.length, y: last.reduce((s, i) => s + (Math.floor(i / cols) + 0.5) * S, 0) / last.length, area: area * SHRINK, at: top });
      } else for (const q of next) walk(q, level + 1, next.length > 1 ? q.length * S * S : area);
    };
    for (const q of pieces(0, far.keys())) walk(q, 0, q.length * S * S);
    known = { most, holes };
    return known;
  }
  const crust = () => (freeze().most + 2.5) * Math.sqrt(time / 100); // the cells measure a little too short
  /** Whether everything that stays in the part is without a hole. */
  const sound = () => freeze().holes.every((h) => h.y + Math.sqrt(h.area / Math.PI) < TOP);

  const svg = stage.svg(360, 236, 'A casting in a mold of sand, cut open: a plate with a thick block, and a riser on top');
  svg.add('rect', { x: 6, y: 8, width: 348, height: 222, rx: 10, class: 'f area plain', style: 'fill-opacity:.16' });
  const id = `cast${Math.round(performance.now() * 1000)}`, clip = svg.add('clipPath', { id }), cut = clip.appendChild(svg.add('path', {}));
  const metal = svg.add('path', { class: 'b solid plain' }), solid = svg.add('path', { class: 'a', 'clip-path': `url(#${id})` }), edge = svg.add('path', { class: 'f bold' });
  const line = svg.add('path', { class: 'f dashed' });
  const holes = [0, 1, 2, 3].map(() => svg.add('ellipse', { class: 'c bold', style: 'fill:var(--card)' }));
  const names = ['the part', 'riser'].map((t) => svg.add('text', { class: 'strong middle' }, t));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const GRIP = TOP - TALL - 4;
  function draw() {
    const d = `M${outline().map((p) => p.join(' ')).join('L')}Z`, s = crust();
    svg.set(cut, { d }); svg.set(metal, { d }); svg.set(edge, { d });
    svg.set(solid, { d, style: `stroke-width:${round(2 * s, 1)}` });
    svg.show(solid, s > 0);
    svg.set(line, { d: `M${riser - wide / 2} ${TOP}H${riser + wide / 2}` });
    holes.forEach((e, i) => {
      const h = freeze().holes[i], on = !!h && s >= h.at - 0.5, r = h ? Math.sqrt(h.area / Math.PI) : 0;
      svg.show(e, on);
      if (on) svg.set(e, { cx: h.x, cy: h.y, rx: Math.max(3, r * 1.15), ry: Math.max(3, r / 1.15) });
    });
    svg.set(names[0], { x: riser < 140 ? 314 : 62, y: LOW + 27 });
    const side = riser < 180 ? 1 : -1;
    svg.set(names[1], { x: riser + side * (wide / 2 + 28), y: TOP - 60 });
    for (const e of [halo, grip]) svg.set(e, { cx: riser, cy: GRIP });
  }
  stage.drawn(draw);
  stage.numbers(() => (time < 100 ? '[b:Liquid] inside, [a:solid] at the walls' : sound() ? 'The hole is in the riser. The part is whole' : 'There is a [c:hole] in the part'));
  const place = (v) => { riser = limit(Math.round(v), L + wide / 2, R - wide / 2); };
  stage.handle({ at: () => [riser, GRIP], way: 'sideways', to: (x) => place(x), axes: [{ label: 'Place of the riser', min: 44, max: 316, step: 2, get: () => riser, set: place, say: (v) => `${v} mm from the left` }] });
  stage.slider({ label: 'Width of the riser', color: 'e', min: 30, max: 120, step: 2, get: () => wide, set: (v) => { wide = v; place(riser); }, say: (v) => `${v} mm` });
  stage.slider({ label: 'Time since pouring', color: 'a', min: 0, max: 100, step: 1, get: () => time, set: (v) => { time = v; }, say: (v) => (v === 100 ? 'all solid' : `${v}%`) });
  const to = (r, w) => () => { wide = w; riser = r; time = 100; stage.update(); };
  const film = (r, w) => async (f) => { await f.set(1, w); await f.set(0, r); await f.set(2, 0); await f.set(2, 100); await f.wait(0.6); };
  return {
    checks: { hole: () => !stage.held && time === 100 && !sound(), feed: () => !stage.held && time === 100 && sound(), least: () => !stage.held && time === 100 && sound() && wide <= 88 },
    solve: { hole: () => { time = 100; stage.update(); }, feed: to(240, 110), least: to(240, 84) },
    film: { hole: async (f) => { await f.set(2, 100); await f.wait(0.6); }, feed: film(240, 110), least: film(240, 84) },
  };
});
