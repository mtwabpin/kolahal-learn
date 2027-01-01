// A pot on a potter's wheel, the right half cut open. The amount of clay stays the same, so the height and the width of the pot decide how thick its wall is.
// Below 6 mm the wall sinks: that border is chosen for this drawing.
visual('things-clay-wheel', (stage) => {
  const W = 360, H = 290, S = 9, CX = 180, FLOOR = 256, CLAY = 750, FOOT = 5, BASE = 1, THIN = 0.6;
  let high = 6, rim = 8.5, fallen = false, turn = 0, rest = 0;
  const shape = (u, r = rim) => FOOT + (r - FOOT) * Math.sin(u * Math.PI / 2) ** 0.9; // the outside, from the foot u = 0 to the rim u = 1
  /** The inside at u, for a wall that is t thick at right angles to its surface. */
  const inner = (u, t = wall(), h = high, r = rim) => { const a = Math.max(0.02, u - 0.02), b = Math.min(1, u + 0.02); return Math.max(0, shape(u, r) - t * Math.hypot(1, (shape(b, r) - shape(a, r)) / ((b - a) * h))); };
  /** The clay in cm³ of a pot with this wall: the bottom is solid, and above it the hollow is left out. */
  function clay(t, h, r) { let v = 0; for (let i = 0; i < 80; i++) { const u = (i + 0.5) / 80; v += Math.PI * (shape(u, r) ** 2 - (u * h < BASE ? 0 : inner(u, t, h, r) ** 2)) * h / 80; } return v; }
  /** The wall's thickness in cm: the one with which the pot has all its clay, and no more. */
  let known = [];
  function wall(h = high, r = rim) {
    if (known[0] === h && known[1] === r) return known[2];
    let lo = 0, hi = 4;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (clay(m, h, r) < CLAY) lo = m; else hi = m; }
    known = [h, r, hi];
    return hi;
  }
  function room() { const t = wall(); let v = 0; for (let i = 0; i < 60; i++) { const z = (i + 0.5) / 60 * high; if (z > BASE) v += Math.PI * inner(z / high, t) ** 2 * high / 60; } return v / 1000; } // liters
  const svg = stage.svg(W, H, 'A pot on a turning wheel, its right half cut open');
  svg.add('path', { d: `M${CX - 12} ${FLOOR + 12}h24v22h-24Z`, class: 'f solid plain' });
  svg.add('path', { d: `M${CX - 118} ${FLOOR}h236v12h-236Z`, class: 'f solid plain' });
  const mark = svg.add('circle', { r: 4, style: 'fill:var(--card)' });
  const hollow = svg.add('path', { class: 'f area plain' }), skin = svg.add('path', { class: 'c area' }), rings = svg.add('path', { class: 'c', style: 'stroke-opacity:.6' }), cut = svg.add('path', { class: 'c solid plain' });
  const size = svg.add('path', { class: 'd' }), word = svg.add('text', { class: 'd strong' }), tall = svg.add('path', { class: 'd' }), tallWord = svg.add('text', { class: 'd strong end' });
  const sunk = svg.add('path', { class: 'c solid plain', d: `M${CX - 92} ${FLOOR}C${CX - 110} ${FLOOR - 40} ${CX - 82} ${FLOOR - 62} ${CX - 58} ${FLOOR - 44}C${CX - 40} ${FLOOR - 30} ${CX - 14} ${FLOOR - 24} ${CX + 8} ${FLOOR - 34}C${CX + 30} ${FLOOR - 76} ${CX + 72} ${FLOOR - 68} ${CX + 84} ${FLOOR - 40}C${CX + 94} ${FLOOR - 22} ${CX + 98} ${FLOOR - 10} ${CX + 92} ${FLOOR}Z` });
  const halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 9, class: 'a grip' });
  const p = (x, z) => `${round(CX + x * S, 1)} ${round(FLOOR - z * S, 1)}`, line = (f) => Array.from({ length: 25 }, (_, i) => f(i / 24)).join('L');
  function draw() {
    const t = wall(), edge = rim - t / 2;
    for (const e of [hollow, skin, rings, cut, size, word, tall, tallWord]) svg.show(e, !fallen);
    svg.show(sunk, fallen);
    // The left half from outside, the right half cut: wall and bottom.
    svg.set(skin, { d: `M${p(0, 0)}L${line((u) => p(-shape(u), u * high))}L${p(0, high)}Z` });
    const from = BASE / high;
    svg.set(hollow, { d: `M${p(0, BASE)}L${line((u) => p(inner(from + (1 - from) * u, t), (from + (1 - from) * u) * high))}L${p(0, high)}Z` });
    svg.set(cut, { d: `M${p(0, 0)}L${line((u) => p(shape(u), u * high))}L${line((u) => p(inner(1 - (1 - from) * u, t), (1 - (1 - from) * u) * high))}L${p(0, BASE)}Z` });
    let d = '';
    for (let z = 1.2; z < high - 0.4; z += 1.5) { const r = shape(z / high); d += `M${p(-r, z)}Q${p(-r * 0.55, z - 0.5 - r * 0.03)} ${p(0, z - 0.5 - r * 0.03)}`; }
    svg.set(rings, { d });
    svg.set(mark, { cx: CX + 100 * Math.cos(turn), cy: FLOOR + 6 });
    svg.show(mark, Math.sin(turn) >= 0);
    // How wide and how high it is.
    const top = FLOOR - high * S - 20;
    svg.set(size, { d: `M${p(-rim, high)}m0 -12v-8M${p(rim, high)}m0 -12v-8M${CX - rim * S} ${top + 4}H${CX + rim * S}` });
    svg.set(word, { x: CX, y: top - 4, class: 'd strong middle' }, `${Math.round(rim * 2)} cm`);
    const left = CX - Math.max(rim, FOOT) * S - 14;
    svg.set(tall, { d: `M${left} ${FLOOR}V${FLOOR - high * S}M${left - 4} ${FLOOR}h8M${left - 4} ${FLOOR - high * S}h8` });
    svg.set(tallWord, { x: left - 5, y: FLOOR - Math.max(high * S / 2, 24) + 5 }, `${Math.round(high)}`);
    const [x, y] = at();
    for (const e of [halo, grip]) { svg.show(e, !fallen); svg.set(e, { cx: x, cy: y }); }
  }
  const at = () => (fallen ? [CX + 84, FLOOR - 48] : [CX + (rim - Math.min(wall(), rim) / 2) * S, FLOOR - high * S]);
  const spin = stage.motion((s) => { turn = (turn + s * 9) % TAU; rest -= s; if (rest < 0 && !stage.held) spin.rest(); stage.draw(); }, { go: false, held: false });
  function form(h, r) {
    if (fallen) return;
    high = limit(h, 6, 24);
    rim = limit(r, 5, 14);
    while (wall() > 2.8) rim += 0.1; // all the clay has to go somewhere: a low pot can't be narrow
    if (wall() < THIN) fallen = true;
    rest = 1.5;
    if (!stage.calm && !spin.on) spin.go();
  }
  const fresh = () => { high = 6; rim = 8.5; fallen = false; };
  stage.drawn(draw);
  stage.numbers(() => (fallen ? '**Thinner than 6 mm: it sank**' : `Wall: **${say(wall() * 10, 0)} mm** | Holds ${say(room(), 1)} liters`));
  const handle = stage.handle({
    at, to: (x, y) => form((FLOOR - y) / S, (x - CX) / S + Math.min(wall(), rim) / 2),
    axes: [{ label: 'Height in cm', min: 6, max: 24, step: 1, get: () => high, set: (v) => form(v, rim) }, { label: 'Half the width in cm', min: 5, max: 14, step: 1, get: () => rim, set: (v) => form(high, v) }],
  });
  stage.again.push(() => handle.show(!fallen));
  stage.buttons([['The same clay again', fresh]]);
  const set = (h, r) => () => { fresh(); form(h, r); stage.update(); };
  return {
    checks: { tall: () => !stage.held && !fallen && Math.round(high) >= 20, fall: () => fallen && !stage.held, bowl: () => !stage.held && !fallen && Math.round(rim * 2) >= 25 },
    solve: { tall: set(21, 6), fall: set(24, 11), bowl: set(9, 13.2) },
    film: {
      tall: async (f) => { await f.set(0, 21, 6); await f.wait(0.5); }, fall: async (f) => { await f.set(0, 24, 11); await f.wait(0.6); },
      bowl: async (f) => { await f.press('The same clay again', 0.3); await f.set(0, 9, 13.2); await f.wait(0.5); },
    },
  };
});
