// Sixty keys on four servers. A finger pulls one server out, and the keys that have to move are marked: by remainder, on a ring, and on a ring with ten points for each server.
visual('computers-servers-ring', (stage) => {
  const KEYS = 60, NAMES = ['A', 'B', 'C', 'D'], COLORS = ['a', 'b', 'd', 'e'], D = 3, PLACES = [42, 138, 214, 300], POINTS = 10, GAP = 26;
  const W = 360, H = 316, MID = [180, 158], R = 120, PARK = [180, 196], IN = 72;
  /** A number from 0 to 360 that depends on the whole text: FNV-1a, stirred once more. */
  function hash(text) {
    let h = 0x811c9dc5;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296 * 360;
  }
  // The names were tried out until the four have about the same: with so few points on a ring that is luck.
  const keys = Array.from({ length: KEYS }, (_, i) => hash(`key 2150/${i}`));
  const more = NAMES.map((n) => Array.from({ length: POINTS - 1 }, (_, k) => hash(`${n}21/${k}`)));
  let mode = 0, out = false, place = PLACES[D], at = null; // mode: remainder, ring, ring with many points. at: where a finger holds D
  const points = (gone, where) => NAMES.flatMap((_, s) => (s === D && gone ? [] : [s === D ? where : PLACES[s], ...(mode === 2 ? more[s] : [])].map((a) => ({ a, s })))).sort((p, q) => p.a - q.a);
  /** The server of each key: the remainder of its number, or the next point clockwise. */
  function owners(gone, where) {
    if (!mode) return keys.map((_, i) => i % (gone ? 3 : 4));
    const list = points(gone, where);
    return keys.map((a) => (list.find((p) => p.a >= a) ?? list[0]).s);
  }
  const moved = () => { const a = owners(false, PLACES[D]), b = owners(out, place); return b.map((s, i) => s !== a[i]); };
  const count = (list) => list.filter(Boolean).length;
  const spot = (a, r) => [MID[0] + r * Math.sin(a / 360 * TAU), MID[1] - r * Math.cos(a / 360 * TAU)];

  const svg = stage.svg(W, H, 'Four servers on a ring, with sixty keys inside it. Keys that had to move to another server have a dark edge');
  const g = svg.group();
  const words = [124, 144].map((y, i) => svg.add('text', { x: MID[0], y, class: `middle${i ? '' : ' strong'}` }));
  const badge = svg.group(), halo = badge.add('circle', { r: 19, class: 'e halo' }), disk = badge.add('circle', { r: 13, class: 'e grip' }), name = badge.add('text', { class: 'middle on' }, 'D');
  const where = () => at ?? (out ? PARK : spot(place, R));
  stage.drawn(() => {
    g.clear();
    const own = owners(out, place), m = moved(), list = points(out, place);
    g.add('circle', { cx: MID[0], cy: MID[1], r: R, class: 'f', style: 'stroke-opacity:.4;stroke-width:3' });
    if (mode) list.forEach((p, i) => {
      // The piece of the ring that belongs to a point: back to the one before it.
      const from = list[(i + list.length - 1) % list.length].a, span = ((p.a - from + 360) % 360) || 360, [x1, y1] = spot(from + 0.6, R), [x2, y2] = spot(p.a - 0.6, R);
      g.add('path', { d: `M${round(x1, 1)} ${round(y1, 1)}A${R} ${R} 0 ${span > 180 ? 1 : 0} 1 ${round(x2, 1)} ${round(y2, 1)}`, class: COLORS[p.s], style: 'stroke-width:5;stroke-linecap:butt' });
      if (mode === 2 && (p.a !== PLACES[p.s] || p.s === D)) { const [x, y] = spot(p.a, R); g.add('circle', { cx: x, cy: y, r: 5, class: `${COLORS[p.s]} dot` }); }
    });
    keys.forEach((a, i) => {
      const [x, y] = spot(a, R - 16 - (i % 3) * 10.5);
      g.add('circle', { cx: x, cy: y, r: m[i] ? 4.8 : 4, class: `${COLORS[own[i]]} solid${m[i] ? '' : ' plain'}`, style: m[i] ? 'stroke:var(--text);stroke-width:2' : null });
    });
    NAMES.forEach((n, s) => {
      const a = s === D ? place : PLACES[s], [x, y] = spot(a, R), [u, v] = spot(a, R + 30), mine = count(own.map((o) => o === s));
      if (s !== D) { g.add('circle', { cx: x, cy: y, r: 13, class: `${COLORS[s]} dot` }); g.add('text', { x, y: y + 5, class: 'middle on' }, n); }
      if (s !== D || !out) g.add('text', { x: u, y: v + 5, class: `${COLORS[s]} strong middle` }, mine);
    });
    svg.set(words[0], {}, `${count(m)} of ${KEYS}`);
    svg.set(words[1], {}, 'keys moved');
    const [x, y] = where();
    for (const e of words) svg.show(e, !(at && Math.abs(x - MID[0]) < 62 && y > 92 && y < 166));
    for (const e of [halo, disk]) svg.set(e, { cx: x, cy: y });
    svg.set(name, { x, y: y + 5 });
    svg.set(disk, { class: out ? 'f grip' : 'e grip' });
  });
  /** The angle for D on the ring: beside another server, not on it. */
  const beside = (a) => {
    a = ((a % 360) + 360) % 360;
    for (const p of PLACES.slice(0, 3)) { const off = ((a - p + 540) % 360) - 180; if (Math.abs(off) < GAP) a = (p + (off < 0 ? -GAP : GAP) + 360) % 360; }
    return Math.round(a);
  };
  stage.handle({
    at: where,
    to: (x, y) => {
      const u = x - MID[0], v = y - MID[1], r = Math.hypot(u, v), k = Math.min(1, R / (r || 1));
      at = [MID[0] + u * k, MID[1] + v * k];
      out = r < IN;
      const a = beside(Math.atan2(u, -v) / TAU * 360);
      if (r > R - 30) at = spot(a, R);
      if (mode === 1 && !out) place = a; // elsewhere it goes back to its place
    },
    axes: [{ label: 'Server D', min: 0, max: 1, step: 1, get: () => (out ? 0 : 1), set: (v) => { out = v < 0.5; at = null; }, say: (v) => (v ? 'on the ring' : 'taken out') }],
  });
  const box = stage.parts.at(-1).box;
  for (const end of ['pointerup', 'pointercancel']) box.addEventListener(end, () => { at = null; stage.update(); });
  const fresh = (m) => { [mode, out, place, at] = [m, false, PLACES[D], null]; };
  stage.choice({ label: 'How a key finds its server', options: ['Remainder', 'Ring', '10 points'], get: () => mode, set: fresh });
  const go = (m) => () => { fresh(m); out = true; stage.update(); };
  const is = (m) => () => mode === m && out && !stage.held;
  const show = (m) => async (film) => { await film.press(['Remainder', 'Ring', '10 points'][m], 0.3); await film.set(0, 0); await film.wait(0.6); };
  return {
    checks: { rest: is(0), ring: is(1), many: is(2) },
    solve: { rest: go(0), ring: go(1), many: go(2) },
    film: { rest: async (film) => { await film.set(0, 0); await film.wait(0.6); }, ring: show(1), many: show(2) },
  };
});
