// A capsule comes back from the Moon. A finger chooses how deep it aims into the air, and its fall is calculated: too flat and it flies out again, too steep and it is braked too hard.
visual('earth-space-home', (stage) => {
  // A ball flight in air that gets e times denser each 7.1 km. 350 kg for each m² of shield (mass divided by drag), 11 km/s at a height of 120 km, without lift.
  const R = 6371, MU = 398600, V0 = 11, TOP = 120, LAYER = 7.1, AIR = 1.225, LOAD = 350, G = 9.80665e-3;
  let aim = 90, flown = null, fly = null;
  /** How steep it comes in at 120 km, if its path without air came down to the height [h]. */
  const steep = (h) => { const r = R + TOP, p = R + h, e = V0 * V0 / 2 - MU / r; return -Math.acos(Math.min(1, p * Math.sqrt(2 * (e + MU / p)) / (r * V0))); };
  const memory = new Map();
  function fall(h) {
    if (memory.has(h)) return memory.get(h);
    const list = [{ x: 0, y: TOP, v: V0, g: 0 }], dt = 0.2;
    let y = TOP, v = V0, a = steep(h), x = 0, t = 0, most = 0, out = false;
    while (y > 8 && t < 3000) {
      const r = R + y, d = AIR * Math.exp(-y / LAYER) * (v * 1000) ** 2 / 2 / LOAD / 1000, pull = MU / r / r;
      most = Math.max(most, d / G);
      v += (-d - pull * Math.sin(a)) * dt;
      a += (v / r - pull / v) * Math.cos(a) * dt;
      y += v * Math.sin(a) * dt;
      x += v * Math.cos(a) / r * R * dt;
      t += dt;
      if (Math.round(t / dt) % 5 === 0) list.push({ x, y, v, g: d / G });
      if (y > TOP + 2) { out = true; break; }
      if (x > 3300 && y > 30) { out = y > 60; break; }
    }
    const end = { list, most, out, far: !out && x > 3200, x, v, t };
    memory.set(h, end);
    return end;
  }
  const result = () => { const f = fall(aim); return f.out ? 'out' : f.far ? 'far' : f.most > 10 ? 'hard' : 'good'; };

  const W = 360, H = 308, GROUND = 284, X = (x) => 14 + x * 0.108, Y = (y) => GROUND - y * 1.95, svg = stage.svg(W, H, 'The air over the ground, drawn in layers, and the path of a capsule that comes from the left');
  for (let k = 0; k < 9; k++) svg.add('rect', { x: 0, y: Y(13 * (k + 1)), width: W, height: GROUND - Y(13 * (k + 1)), class: 'a area plain', style: 'fill-opacity:.075' });
  svg.add('path', { d: `M0 ${GROUND}H${W}`, class: 'd heavy' });
  for (const v of [50, 100]) { svg.add('path', { d: `M0 ${Y(v)}H${W}`, class: 'grid' }); svg.add('text', { x: 356, y: Y(v) + 15, class: 'end' }, `${v} km`); }
  svg.add('text', { x: 6, y: GROUND + 18 }, 'ground');
  for (const v of [1000, 2000, 3000]) { svg.add('path', { d: `M${X(v)} ${GROUND}v6`, class: 'd' }); svg.add('text', { x: limit(X(v), 30, 330), y: GROUND + 20, class: 'middle' }, v === 1000 ? '1000 km' : v); }
  const aimed = svg.add('path', { class: 'e dashed' }), path = svg.add('path', { class: 'e bold' }), hot = [0, 1, 2].map((k) => svg.add('path', { class: 'c', style: `stroke-width:${[5, 9, 13][k]};stroke-opacity:${[0.35, 0.45, 0.6][k]}` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The capsule from close by: blunt end first, with the hot air that it pushes before it.
  const BX = 300, BY = 48, near = svg.group();
  near.add('rect', { x: 236, y: 2, width: 122, height: 78, rx: 10, style: 'fill:var(--card);stroke:var(--muted);stroke-opacity:.6' });
  const shock = near.add('path', { class: 'c heavy' }), fire = near.add('path', { class: 'c area plain' });
  near.add('path', { d: `M${BX + 8} ${BY - 19}L${BX - 20} ${BY - 9}V${BY + 9}L${BX + 8} ${BY + 19}Q${BX + 15} ${BY} ${BX + 8} ${BY - 19}Z`, class: 'f solid', style: 'stroke:var(--card)' });
  const load = near.add('text', { x: 242, y: 18, class: 'strong' });
  const craft = svg.add('path', { d: 'M5 -8L-9 -3V3L5 8Q9 0 5 -8Z', class: 'solid', style: 'fill:var(--text);stroke:var(--card);stroke-width:1' });

  const low = () => { const r = R + TOP; return 2 * -steep(aim) * R; }; // about where the path without air is lowest
  const where = () => [X(low() * 0.985), Y(aim)];
  function draw() {
    const f = fall(aim), k = fly ? Math.min(fly.k, f.list.length - 1) : flown ? f.list.length - 1 : 0, p = f.list[Math.floor(k)], n = f.list[Math.min(Math.floor(k) + 1, f.list.length - 1)];
    // Without air: a curve through the top of the air and the point that is aimed at.
    const [hx, hy] = where(), sx = X(0), sy = Y(TOP);
    svg.set(aimed, { d: `M${round(sx - 14)} ${round(sy - 10)}Q${round((sx + hx) / 2)} ${round(hy)} ${round(hx)} ${round(hy)}Q${round(hx + (hx - sx) / 2)} ${round(hy)} ${round(2 * hx - sx)} ${sy}` });
    const seen = f.list.slice(0, Math.floor(k) + 1), to = (list) => list.map((q, i) => `${i ? 'L' : 'M'}${round(X(q.x), 1)} ${round(Math.max(Y(q.y), 0), 1)}`).join('');
    svg.set(path, { d: fly || flown ? to(seen) : '' });
    // Redder and wider where the air brakes harder.
    hot.forEach((e, i) => { const at = [1, 4, 10][i]; let d = '', on = false; if (fly || flown) for (const q of seen) { if (q.g >= at) { d += `${on ? 'L' : 'M'}${round(X(q.x), 1)} ${round(Y(q.y), 1)}`; on = true; } else on = false; } svg.set(e, { d }); });
    for (const e of [halo, grip]) { svg.show(e, !fly); svg.set(e, { cx: hx, cy: hy }); }
    const a = Math.atan2(Y(n.y) - Y(p.y), X(n.x) - X(p.x)) || 0.4;
    svg.set(craft, { transform: `translate(${round(X(p.x), 1)} ${round(Math.max(Y(p.y), 6), 1)}) rotate(${round((fly || flown ? a : 0.35) * 360 / TAU)})` });
    const g = fly ? p.g : flown ? f.most : 0, s = limit(g / 10, 0, 1.3);
    svg.set(shock, { d: `M${BX + 4} ${BY - 27}Q${BX + 31 - s * 6} ${BY} ${BX + 4} ${BY + 27}`, style: `stroke-opacity:${round(limit(s * 1.5, 0, 1))}` });
    svg.set(fire, { d: `M${BX + 9} ${BY - 18}Q${BX + 15} ${BY} ${BX + 9} ${BY + 18}L${BX + 5} ${BY + 26}Q${BX + 30 - s * 6} ${BY} ${BX + 5} ${BY - 26}Z`, style: `fill-opacity:${round(limit(s, 0, 0.9))}` });
    svg.set(load, { class: `strong ${g > 10 ? 'c' : ''}` }, fly ? `${say(g, 1)} × weight` : flown ? `up to ${say(g, 1)} ×` : 'the capsule');
  }
  stage.drawn(draw);
  const TEXT = { out: '[c:flies out into space again]', far: '[c:comes down too far away]', hard: '[c:braked too hard]', good: '[d:home]' };
  stage.numbers(() => `aimed at [e:${aim} km] | ${fly ? 'coming in' : flown ? TEXT[result()] : 'speed 11 km/s'}`);
  const set = (v) => { if (fly) return; aim = limit(Math.round(v), 10, 100); flown = null; };
  stage.handle({ at: where, way: 'upright', to: (_, y) => set((GROUND - y) / 1.95), axes: [{ label: 'How deep the path would go without air', min: 10, max: 100, step: 1, get: () => aim, set, say: (v) => `${v} kilometers over the ground` }] });
  const end = () => { fly = null; flown = { aim }; };
  const run = stage.motion((s) => { if (!fly) { run.rest(); return; } fly.k += s * 75; if (fly.k >= fall(aim).list.length - 1) { end(); stage.update(); } else draw(); }, { go: false, held: false });
  const go = () => { if (fly) return; flown = null; if (stage.calm) end(); else { fly = { k: 0 }; run.go(); } };
  stage.buttons([['Come in', go]]);
  const put = (v) => () => { fly = null; aim = v; end(); stage.update(); }, film = (v) => async (m) => { if (aim !== v) await m.set(0, v); await m.press('Come in', fall(v).list.length / 75 + 0.6); };
  const is_ = (kind) => () => !fly && flown !== null && result() === kind;
  return {
    checks: { flat: is_('out'), steep: () => is_('hard')() && Math.abs(aim - 25) <= 3, good: is_('good') },
    solve: { flat: put(85), steep: put(25), good: put(56) },
    film: { flat: film(85), steep: film(25), good: film(56) },
  };
});
