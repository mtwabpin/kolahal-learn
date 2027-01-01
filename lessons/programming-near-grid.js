// A field in cells. Who is near the person? Only the cells that the circle touches are opened, and only their dots are measured. A finger pulls the person, a slider makes the cells smaller and larger.
visual('programming-near-grid', (stage) => {
  const W = 360, H = 270, R = 42, SIDES = [10, 15, 20, 30, 45, 60, 90, 180, 360]; // in units of the drawing, and in meters
  let seed = 11, p = [96, 150], size = 1;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const DOTS = [];
  while (DOTS.length < 80) { const d = [8 + chance() * (W - 16), 8 + chance() * (H - 16)]; if (DOTS.every((o) => Math.hypot(o[0] - d[0], o[1] - d[1]) > 13)) DOTS.push(d); }

  /** The cells of side s that the circle around q touches, each [column, row]. */
  function opened(s, [x, y] = p) {
    const out = [];
    for (let c = Math.max(0, Math.floor((x - R) / s)); c * s < Math.min(W, x + R); c++) {
      for (let r = Math.max(0, Math.floor((y - R) / s)); r * s < Math.min(H, y + R); r++) if (Math.hypot(x - limit(x, c * s, c * s + s), y - limit(y, r * s, r * s + s)) < R) out.push([c, r]);
    }
    return out;
  }
  /** What a search with cells of side s does: the cells it opens, the dots it measures, and those of them that are near. */
  function search(s, q = p) {
    const cells = opened(s, q), keys = new Set(cells.map(String)), measured = DOTS.filter(([x, y]) => keys.has(`${Math.floor(x / s)},${Math.floor(y / s)}`));
    return { cells, measured, near: measured.filter(([x, y]) => Math.hypot(x - q[0], y - q[1]) <= R), looks: cells.length + measured.length };
  }
  const fewest = () => Math.min(...SIDES.map((s) => search(s).looks));

  const svg = stage.svg(W, H, 'A field with many dots, divided into cells, and a person with a circle around');
  const open = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.2' }), lines = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.55' });
  const dots = DOTS.map(([cx, cy]) => svg.add('circle', { cx, cy, r: 4 }));
  const ring = svg.add('circle', { r: R, class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const s = SIDES[size], { cells, measured, near } = search(s);
    let d = `M.5 .5H${W - 0.5}V${H - 0.5}H.5Z`;
    for (let x = s; x < W; x += s) d += `M${x} 0V${H}`;
    for (let y = s; y < H; y += s) d += `M0 ${y}H${W}`;
    svg.set(lines, { d });
    svg.set(open, { d: cells.map(([c, r]) => `M${c * s} ${r * s}H${Math.min(W, c * s + s)}V${Math.min(H, r * s + s)}H${c * s}Z`).join('') });
    DOTS.forEach((o, k) => { const n = near.includes(o), m = measured.includes(o); svg.set(dots[k], { r: n ? 5.5 : m ? 4.5 : 3, class: n ? 'd dot' : m ? 'b dot' : 'f solid plain', style: n || m ? 'stroke-width:1' : 'fill-opacity:.7' }); });
    for (const e of [ring, halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
  });
  stage.numbers(() => { const { cells, measured, near, looks } = search(SIDES[size]); return `[b:cells opened: ${cells.length}] | [b:dots measured: ${measured.length}] | **looks: ${looks}** | [d:near: ${near.length}]`; });
  const go = (x, y) => { p = [limit(x, 12, W - 12), limit(y, 12, H - 12)]; };
  stage.handle({
    at: () => p, to: go,
    axes: [{ label: 'The person, from left to right', min: 12, max: W - 12, step: 2, get: () => p[0], set: (v) => go(v, p[1]) }, { label: 'The person, from top to bottom', min: 12, max: H - 12, step: 2, get: () => p[1], set: (v) => go(p[0], v) }],
  });
  stage.slider({ label: 'Side of a cell', color: 'b', min: 0, max: SIDES.length - 1, step: 1, get: () => size, set: (v) => { size = v; }, say: (v) => `${SIDES[v]} m` });
  const near = () => search(SIDES[size]).near.length;
  return {
    checks: { crowd: () => !stage.held && near() >= 7, one: () => SIDES[size] === W, best: () => !stage.held && search(SIDES[size]).looks === fewest() },
    solve: {
      crowd: () => { let most = 0, to = p; for (let x = 50; x < W - 48; x += 4) for (let y = 50; y < H - 48; y += 4) { const n = search(30, [x, y]).near.length; if (n > most) { most = n; to = [x, y]; } } p = to; stage.update(); },
      one: () => { size = SIDES.length - 1; stage.update(); },
      best: () => { const f = fewest(); size = SIDES.findLastIndex((s) => search(s).looks === f); stage.update(); },
    },
  };
});
