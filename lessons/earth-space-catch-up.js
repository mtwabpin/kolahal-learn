// A spacecraft 30 km behind a station, seen by somebody who flies along with the station. A finger pulls its push, and it flies a lap around the Earth on the real path.
visual('earth-space-catch-up', (stage) => {
  // For a small push dv along the way, next to a circular orbit (Clohessy and Wiltshire): ahead = 4·dv/n·sin(nt) − 3·dv·t, up = 2·dv/n·(1 − cos(nt)).
  const N = Math.sqrt(398600 / 6778 ** 3), LAP = TAU / N, GAP = 30;
  let push = 0, laps = 1, flown = null, fly = null, trails = [];
  const ahead = (dv, t) => (4 * dv / N * Math.sin(N * t) - 3 * dv * t) / 1000, up = (dv, t) => 2 * dv / N * (1 - Math.cos(N * t)) / 1000;
  const now = () => fly ?? flown ?? { dv: 0, t: 0, laps };
  const from = (q) => -GAP + ahead(q.dv, q.t);

  const W = 360, H = 312, SX = 308, SY = 192, KM = 4.4, svg = stage.svg(W, H, 'A space station and a spacecraft behind it, seen from the side, with the Earth below');
  const X = (v) => SX + v * KM, Y = (v) => SY - v * KM;
  // From far away: both on their way around the Earth. The distance between them is drawn much too large there.
  const CX = 62, CY = 66, R = 44;
  svg.add('circle', { cx: CX, cy: CY, r: R - 9, class: 'a area' });
  svg.add('path', { d: `M${CX - 14} ${CY - 16}q12 -8 18 2t-6 14t-12 -4zM${CX + 4} ${CY + 8}q10 -2 10 6t-10 6z`, class: 'd area plain', style: 'fill-opacity:.6' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f dashed' });
  const far = [svg.add('circle', { r: 4.5, class: 'd dot' }), svg.add('circle', { r: 4.5, class: 'e dot' })];
  svg.add('text', { x: 122, y: 24 }, 'both go around the Earth');
  svg.add('path', { d: 'M0 290Q180 278 360 290V312H0Z', class: 'a area plain' });
  svg.add('text', { x: 180, y: 304, class: 'middle' }, 'the Earth, 400 km below');
  svg.add('path', { d: `M0 ${SY}H${W}`, class: 'f dashed', style: 'stroke-opacity:.6' });
  const wind = svg.arrow('f bold');
  wind.to(292, 262, 348, 262);
  svg.add('text', { x: 286, y: 266, class: 'end' }, 'they fly this way');
  // A scale of 10 km.
  svg.add('path', { d: `M14 258v8M14 262H${14 + 10 * KM}m0 -4v8`, class: 'f' });
  svg.add('text', { x: 20 + 10 * KM, y: 266 }, '10 km');
  const station = svg.group({ transform: `translate(${SX} ${SY})` });
  station.add('rect', { x: -15, y: -5, width: 30, height: 10, rx: 4, class: 'd solid' });
  station.add('path', { d: 'M-9 -6V-23M9 -6V-23M-9 6V23M9 6V23', class: 'd', style: 'stroke-width:5;stroke-linecap:butt' });
  svg.add('text', { x: SX, y: SY + 42, class: 'd strong middle' }, 'station');
  const cut = `catch${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: cut }).append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const old = svg.add('path', { class: 'f', 'clip-path': `url(#${cut})` }), trail = svg.add('path', { class: 'e bold', 'clip-path': `url(#${cut})` }), arrow = svg.arrow('e heavy'), jet = svg.add('path', { class: 'c area' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 7, class: 'e grip' }), craft = svg.add('path', { d: 'M12 0L5 -7H-10V7H5Z', class: 'e solid' });
  const words = svg.add('text', { x: 354, y: 62, class: 'end strong' }), more = svg.add('text', { x: 354, y: 82, class: 'end' });
  const line = (q, to) => Array.from({ length: 61 }, (_, k) => { const t = to * k / 60; return `${k ? 'L' : 'M'}${round(X(-GAP + ahead(q.dv, t)), 1)} ${round(Y(up(q.dv, t)), 1)}`; }).join('');
  const PX = 32, hand = () => [X(-GAP) + push * PX, SY - 42];
  function draw() {
    const q = now(), x = X(from(q)), y = Y(up(q.dv, q.t)), idle = !fly, a = TAU * q.t / LAP - TAU / 8;
    svg.set(old, { d: trails.slice(-3).map((t) => line(t, t.t)).join(''), style: 'stroke-opacity:.5' });
    svg.set(trail, { d: q.t ? line(q, q.t) : '' });
    svg.set(craft, { transform: `translate(${round(limit(x, 12, W - 13), 1)} ${round(y, 1)})` });
    // The push that is being chosen: an arrow over the place where it starts.
    const [hx, hy] = hand(), sx = X(-GAP);
    for (const e of [halo, grip]) { svg.show(e, idle); svg.set(e, { cx: hx, cy: hy }); }
    if (idle && Math.abs(push) > 0.3) arrow.to(sx, hy, hx - Math.sign(push) * 9, hy); else arrow.show(false);
    const s = Math.sign(fly ? fly.dv : 0), puff = fly && fly.t < LAP * 0.06;
    svg.set(jet, { d: puff ? `M${x - s * 11} ${y - 5}L${x - s * 30} ${y}L${x - s * 11} ${y + 5}Z` : '' });
    far.forEach((e, k) => { const b = a + (k ? (from(q)) / GAP * 0.55 : 0), r = R + (k ? up(q.dv, q.t) * 0.9 : 0); svg.set(e, { cx: CX + r * Math.sin(b), cy: CY - r * Math.cos(b) }); });
    const gap = from(q), done = !fly && flown;
    svg.set(words, { class: `end strong ${done && Math.abs(gap) < 1 ? 'd' : ''}` }, done && Math.abs(gap) < 1 ? 'At the station' : `${say(Math.abs(gap), 0)} km ${gap <= 0 ? 'behind' : 'ahead'}`);
    const h = up(q.dv, q.t);
    svg.set(more, {}, fly && Math.abs(h) > 0.3 ? `${say(Math.abs(h), 1)} km ${h > 0 ? 'higher: too slow' : 'lower: faster around'}` : done ? `after ${say(flown.t / LAP * 93, 0)} minutes` : 'at the same height');
  }
  stage.drawn(draw);
  stage.numbers(() => `push [e:${push ? `${say(Math.abs(push), 1)} m/s ${push > 0 ? 'toward the station' : 'away from it'}` : 'none'}]`);
  const set = (v) => { if (fly) return; if (flown) { trails.push(flown); flown = null; } push = limit(snap(v, 0.1), -2, 2); };
  stage.handle({ at: hand, way: 'sideways', to: (x) => set((x - X(-GAP)) / PX), axes: [{ label: 'Push', min: -2, max: 2, step: 0.1, get: () => push, set, say: (v) => `${say(Math.abs(v), 1)} meters a second ${v < 0 ? 'away from the station' : 'toward the station'}` }] });
  stage.choice({ label: 'How long it flies', options: ['One lap', 'Two laps'], get: () => laps - 1, set: (v) => { if (fly) return; if (flown) { trails.push(flown); flown = null; } laps = v + 1; } });
  const end = (dv = push) => { fly = null; flown = { dv, laps, t: laps * LAP }; };
  const run = stage.motion((s) => {
    if (!fly) { run.rest(); return; }
    fly.t += s * LAP / 3.5;
    if (fly.t >= fly.laps * LAP) { end(fly.dv); stage.update(); } else draw();
  }, { go: false, held: false });
  const go = () => { if (fly || !push) return; if (flown) trails.push(flown); flown = null; if (stage.calm) end(); else { fly = { dv: push, laps, t: 0 }; run.go(); } };
  stage.buttons([['Push and fly', go]]);
  const put = (dv, n) => () => { fly = null; laps = n; push = dv; end(); stage.update(); };
  const film = (dv, n) => async (m) => { if (laps !== n) await m.set(1, n - 1); await m.set(0, dv); await m.press('Push and fly', 3.8 * n); };
  const near = (n) => !fly && flown?.laps === n && Math.abs(from(flown)) < 1;
  return {
    checks: { toward: () => !fly && flown?.laps === 1 && flown.dv >= 0.5, away: () => !fly && flown?.dv <= -0.5, meet: () => near(1), two: () => near(2) },
    solve: { toward: put(1, 1), away: put(-1, 1), meet: put(-1.8, 1), two: put(-0.9, 2) },
    film: { toward: film(1, 1), away: film(-1, 1), meet: film(-1.8, 1), two: film(-0.9, 2) },
  };
});
