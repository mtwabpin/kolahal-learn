// A layer of sand on a hillside. One finger tilts the hill, another raises the water in the layer, until a slab of it slides.
visual('engineering-soil-slope', (stage) => {
  // The layer is 3 m deep, with 20 kN/m³ damp or wet and a friction angle of 34°. Water flows down in it, level with the slope, [high] meters over the rock.
  const DEEP = 3, SOIL = 20, WATER = 10, PHI = 34, LOW = 10, STEEP = 36, rad = (v) => v * TAU / 360;
  let tilt = 26, high = 0;
  /** On the rock, in kPa: what pulls the slab down the slope, and what friction can hold. The water takes its part of the pressing and none of the pulling. */
  const pull = () => SOIL * DEEP * Math.sin(rad(tilt)) * Math.cos(rad(tilt)), hold = () => (SOIL * DEEP - WATER * high) * Math.cos(rad(tilt)) ** 2 * Math.tan(rad(PHI));
  const safety = () => hold() / pull(), holds = () => safety() > 0.9999;

  const svg = stage.svg(360, 318, 'A layer of sand on a hillside with water in it, and two bars: what pulls it down and what friction can hold');
  const CX = 180, CY = 160, M = 18, L = 24, R = 336, EDGE = [122, 262], WX = 76, HX = 316;
  const rock = (x) => CY - (x - CX) * Math.tan(rad(tilt)), top = (x) => rock(x) - DEEP * M, wet = (x) => rock(x) - high * M, P = (x, y) => `${round(x, 1)} ${round(y, 1)}`;
  const band = (from, to, f, g) => `M${P(from, f(from))}L${P(to, f(to))}L${P(to, g(to))}L${P(from, g(from))}Z`;
  const stone = svg.add('path', { class: 'f area plain' }), still = [0, 1].map(() => svg.add('path', { class: 'b area plain' })), pool = [0, 1].map(() => svg.add('path', { class: 'a area plain' }));
  const bed = svg.add('path', { class: 'f bold' }), slab = svg.group(), body = slab.add('path', { class: 'b area' }), flood = slab.add('path', { class: 'a area plain' }), trees = slab.add('path', { class: 'd bold', style: 'fill:color-mix(in srgb, var(--good) 40%, var(--card))' });
  const down = svg.arrow('c heavy'), back = svg.arrow('d heavy');
  const grips = [['a', 14, 'halo'], ['a', 8, 'grip'], ['e', 14, 'halo'], ['e', 8, 'grip']].map(([c, r, k]) => svg.add('circle', { r, class: `${c} ${k}` }));
  const angle = svg.add('text', { class: 'e strong end' });
  const BX = 92, K = 5.6, rows = [['pulls', 'c', 284], ['can hold', 'd', 306]].map(([n, c, y]) => { svg.add('text', { x: BX - 8, y: y + 5, class: `${c} strong end` }, n); return svg.add('rect', { x: BX, y: y - 8, height: 16, rx: 2, class: `${c} solid plain`, style: 'fill-opacity:.8' }); });
  function draw() {
    const s = Math.sin(rad(tilt)), c = Math.cos(rad(tilt)), slid = holds() ? 0 : 24, [a, b] = EDGE;
    svg.set(stone, { d: `M${P(L, rock(L))}L${P(R, rock(R))}V262H${L}Z` });
    svg.set(bed, { d: `M${P(L, rock(L))}L${P(R, rock(R))}` });
    [[L, a - (slid ? 30 : 0)], [b, R]].forEach(([p, q], i) => { svg.set(still[i], { d: band(p, q, rock, top) }); svg.set(pool[i], { d: band(p, q, rock, wet) }); });
    svg.set(body, { d: band(a, b, rock, top) });
    svg.set(flood, { d: band(a, b, rock, wet) });
    let d = '';
    for (const x of [150, 232]) { const y = top(x); d += `M${P(x, y)}v-9M${P(x - 9, y - 9)}h18l-9 -20Z`; }
    svg.set(trees, { d });
    svg.set(slab.root, { transform: `translate(${round(-slid * c, 1)} ${round(slid * s, 1)})` });
    // The two forces along the slope, drawn at the slab: one in the middle of it, one on the rock.
    const [x, y] = [CX + 12 - slid * c, rock(CX + 12) - 30 + slid * s], [u, v] = [CX - 8 - slid * c, rock(CX - 8) - 7 + slid * s], F = 2.1, used = Math.min(pull(), hold());
    down.to(x, y, x - pull() * F * c, y + pull() * F * s, 12);
    back.to(u - 24 * c, v + 24 * s, u + (used * F - 24) * c, v - (used * F - 24) * s, 12);
    svg.set(rows[0], { width: pull() * K });
    svg.set(rows[1], { width: hold() * K });
    for (const e of grips.slice(0, 2)) svg.set(e, { cx: WX, cy: wet(WX) });
    for (const e of grips.slice(2)) svg.set(e, { cx: HX, cy: top(HX) });
    svg.set(angle, { x: HX + 24, y: rock(HX) + 32 }, `${say(tilt)}°`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Water] ${say(high, 1)} of 3 m | Holds ${say(safety(), 2)} times what pulls | ${holds() ? '[d:it holds]' : '[c:it slides]'}`);
  const lean = (v) => { tilt = Math.round(limit(v, LOW, STEEP)); }, rain = (v) => { high = limit(snap(v, 0.1), 0, DEEP); };
  stage.handle({ at: () => [HX, top(HX)], way: 'upright', to: (x, y) => lean(Math.atan((CY - DEEP * M - y) / (HX - CX)) * 360 / TAU), axes: [{ label: 'Tilt of the hill', min: LOW, max: STEEP, step: 1, get: () => tilt, set: lean, say: (v) => `${say(v)}°` }] });
  stage.handle({ at: () => [WX, wet(WX)], way: 'upright', to: (x, y) => rain((rock(WX) - y) / M), axes: [{ label: 'Water over the rock', min: 0, max: DEEP, step: 0.1, get: () => high, set: rain, say: (v) => `${say(v, 1)} m` }] });
  const put = (t, h) => () => { lean(t); rain(h); stage.update(); };
  return {
    checks: {
      dry: () => !stage.held && !high && holds() && tilt >= 34,
      rain: () => !stage.held && tilt >= 23 && tilt <= 25 && !holds(),
      full: () => !stage.held && high === DEEP && holds() && tilt >= 18,
    },
    solve: { dry: put(34, 0), rain: put(24, 2.2), full: put(18, 3) },
  };
});
