// A spacecraft flies past a planet that moves itself. A finger chooses where it passes, and the two ways to look at it can be changed: from the Sun, or riding with the planet.
visual('earth-space-swing', (stage) => {
  // Lengths in radii of Jupiter (71 492 km), speeds in km/s, time in units of 1000 s. The planet moves to the right.
  const JR = 71.492, MU = 1.26687e5 / JR, V = [13, 0], IN = [5, 9], REL = [IN[0] - V[0], IN[1] - V[1]], V2 = REL[0] ** 2 + REL[1] ** 2, A = MU / V2, LEAST = 4.2, NEAREST = Math.sqrt((1 + LEAST / A) ** 2 - 1) * A, MOST = 30, END = 180;
  const KS = 1 / JR; // km/s times 1000 s, in radii
  let side = 16, ride = 0, time = 0;
  const first = Math.ceil(NEAREST);
  /** Where the craft is as seen from the planet, and its speed there, t · 1000 s after its nearest point. A hyperbola: M = e · sinh(H) − H. */
  function rel(t, b = side) {
    const e = Math.hypot(1, b / A), M = Math.sqrt(MU * KS * KS / A ** 3) * t, q = Math.sqrt(e * e - 1);
    let h = Math.asinh(M / e);
    for (let k = 0; k < 12; k++) h -= (e * Math.sinh(h) - h - M) / (e * Math.cosh(h) - 1);
    const d = e * Math.cosh(h) - 1, x = A * (e - Math.cosh(h)), y = A * q * Math.sinh(h), vx = -Math.sinh(h) / d, vy = q * Math.cosh(h) / d, speed = Math.sqrt(V2);
    // Turned so that it comes in along REL. s is the way around: +1 to the left, when the planet is on its left.
    const s = b > 0 ? 1 : -1, come = Math.atan2(q, 1), turn = Math.atan2(REL[1], REL[0]), go = (px, py) => { const yy = py * s, a = turn - come * s, c = Math.cos(a), z = Math.sin(a); return [px * c - yy * z, px * z + yy * c]; };
    return { at: go(x, y), v: go(vx * speed, vy * speed) };
  }
  const sunny = (t) => { const r = rel(t); return { at: [r.at[0] + V[0] * KS * t, r.at[1] + V[1] * KS * t], v: [r.v[0] + V[0], r.v[1] + V[1]], planet: [V[0] * KS * t, 0] }; };
  /** Long after it has passed. */
  const last = () => { const s = side > 0 ? 1 : -1, e = Math.hypot(1, side / A), bend = 2 * Math.asin(1 / e), a = Math.atan2(REL[1], REL[0]) + s * bend, v = Math.sqrt(V2); return [v * Math.cos(a), v * Math.sin(a)]; };
  const out = () => { const [x, y] = last(); return ride ? Math.hypot(x, y) : Math.hypot(x + V[0], y + V[1]); }, into = () => Math.hypot(...(ride ? REL : IN)), real = () => { const [x, y] = last(); return Math.hypot(x + V[0], y + V[1]); };

  const W = 360, H = 316, CX = 172, CY = 158, PX = 3.4, svg = stage.svg(W, H, 'A planet that moves to the right, and the path of a spacecraft that flies past it');
  const X = (v) => CX + v * PX, Y = (v) => CY - v * PX, clip = `swing${Stage.count = (Stage.count ?? 0) + 1}`, cut = svg.add('clipPath', { id: clip });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  for (const [x, y] of [[20, 40], [66, 22], [330, 62], [300, 286], [34, 210], [250, 300], [342, 214], [120, 292], [212, 18]]) svg.add('circle', { cx: x, cy: y, r: 1.2, style: 'fill:var(--muted);stroke:none' });
  const track = svg.add('path', { class: 'b dashed' }), inside = svg.group({ 'clip-path': `url(#${clip})` });
  const path = inside.add('path', { class: 'e bold' }), ghosts = [-1, 1].map(() => svg.add('circle', { r: 10, class: 'b dashed' }));
  const when = ['earlier', 'later'].map((w, k) => svg.add('text', { x: X((k ? 1 : -1) * V[0] * KS * END), y: CY + 27, class: 'middle' }, w));
  const planet = svg.group(), drive = svg.arrow('b heavy');
  planet.add('circle', { r: 10, class: 'b', style: 'fill:var(--card)' });
  planet.add('circle', { r: 10, class: 'b area' });
  planet.add('path', { d: 'M-9 -3.5H9M-9.5 2H9.5', class: 'b' });
  const before = svg.arrow('a heavy'), after = svg.arrow('d heavy'), one = svg.add('text', { class: 'a strong' }), two = svg.add('text', { class: 'strong' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), craft = svg.add('path', { d: 'M9 0L-6 -6L-3 0L-6 6Z', class: 'e solid', style: 'stroke:var(--card);stroke-width:1' });

  const spot = (t) => { const q = ride ? rel(t) : sunny(t); return [X(q.at[0]), Y(q.at[1]), q.v]; };
  const inside_ = ([x, y]) => x > 12 && x < W - 12 && y > 12 && y < H - 16;
  /** The last moment at which the craft is in the picture. */
  const leaves = () => { let t = 0; while (t < END && inside_(spot(t + 3))) t += 3; return t; };
  function draw() {
    svg.set(path, { d: Array.from({ length: 121 }, (_, k) => { const u = k / 60 - 1, t = Math.sign(u) * Math.abs(u) ** 1.7 * END, [x, y] = spot(t); return `${k ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`; }).join('') });
    const p = (t) => (ride ? 0 : V[0] * KS * t);
    svg.set(track, { d: ride ? '' : `M0 ${CY}H${W}` });
    ghosts.forEach((g, k) => { svg.show(g, !ride); svg.set(g, { cx: X(p(k ? END : -END)), cy: CY }); svg.show(when[k], !ride); });
    svg.set(planet.root, { transform: `translate(${round(X(p(time)), 1)} ${CY})` });
    if (ride) drive.show(false); else drive.to(X(p(time)) + 13, CY, X(p(time)) + 13 + V[0] * 2.4, CY);
    const [hx, hy] = spot(-END);
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    const [cx, cy, v] = spot(time);
    svg.set(craft, { transform: `translate(${round(cx, 1)} ${round(cy, 1)}) rotate(${round(-Math.atan2(v[1], v[0]) * 360 / TAU)})` });
    // The two speeds: arrows as long as they are large.
    const from = ride ? REL : IN, L = 2.4, f = Math.hypot(...from), bx = hx + from[0] / f * 16, by = hy - from[1] / f * 16;
    before.to(bx, by, bx + from[0] * L, by - from[1] * L);
    svg.set(one, { x: hx + (hx > 120 ? -20 : 20), y: hy + 5, class: `a strong ${hx > 120 ? 'end' : ''}` }, `${say(into(), 1)}`);
    const t = leaves(), [ex, ey] = spot(t), [lx, ly] = last(), o = ride ? [lx, ly] : [lx + V[0], ly + V[1]], gain = out() - into(), c = Math.abs(gain) < 0.05 ? 'a' : gain > 0 ? 'd' : 'c';
    for (const e of [after.line, after.head]) svg.set(e, { class: `${c} heavy${e === after.head ? ' solid' : ''}` });
    after.to(ex - o[0] * L, ey + o[1] * L, ex, ey);
    // Its number stands beside it, on the side where the first number isn't.
    const z = Math.hypot(...o), side_ = o[1] > 0 ? 1 : -1, beside = (up) => [ex - o[0] * L / 2 - up * o[1] / z * 20, ey + o[1] * L / 2 - up * o[0] / z * 16], ox = hx + (hx > 120 ? -34 : 34);
    const [mx, my] = [side_, -side_].map(beside).find(([x, y]) => Math.abs(x - ox) > 34 || Math.abs(y - hy) > 18) ?? [ex, ey - 24];
    svg.set(two, { x: limit(mx, 24, W - 24), y: limit(my + 5, 16, H - 10), class: `${c} strong middle` }, say(out(), 1));
  }
  stage.drawn(draw);
  stage.numbers(() => `before [a:${say(into(), 1)} km/s] | after **${say(out(), 1)} km/s**`);
  const set = (v) => { const b = limit(Math.round(v), -MOST, MOST); side = Math.abs(b) >= first ? b : (b || side) < 0 ? -first : first; };
  // Sideways the start moves with the distance at which the craft would pass. Found by halving, since the planet pulls there already.
  const startX = (b) => { const keep = side; side = b; const x = spot(-END)[0]; side = keep; return x; };
  const findB = (x) => { let best = side, d = Infinity; for (let b = -MOST; b <= MOST; b++) { if (Math.abs(b) < first) continue; const g = Math.abs(startX(b) - x); if (g < d) [best, d] = [b, g]; } return best; };
  stage.handle({ at: () => spot(-END).slice(0, 2), way: 'sideways', to: (x) => set(findB(x)), axes: [{ label: 'Where the craft passes: behind the planet or in front of it', min: -MOST, max: MOST, step: 1, get: () => side, set, say: (v) => `${Math.abs(v)} planet radii ${v < 0 ? 'behind' : 'in front'}` }] });
  stage.choice({ label: 'Who looks', options: ['From the Sun', 'From the planet'], get: () => ride, set: (v) => { ride = v; } });
  stage.motion((s) => { time += s * 90; if (time > END * 1.15) time = -END; draw(); });
  const go = (b, v) => () => { side = b; ride = v; stage.update(); };
  return {
    checks: { behind: () => !stage.held && !ride && side < 0 && real() > 15, front: () => !stage.held && !ride && side > 0 && real() < Math.hypot(...IN), most: () => !stage.held && !ride && real() >= 23, ride: () => ride === 1 },
    solve: { behind: go(-20, 0), front: go(14, 0), most: go(-first, 0), ride: go(-first, 1) },
  };
});
