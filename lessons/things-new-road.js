// Two ways from one town to another, and a bridge between them. Each driver takes the way that is fastest at the moment: a finger shares them out, then opens the bridge.
visual('things-new-road', (stage) => {
  const ALL = 40, WIDE = 45; // hundreds of cars, minutes on a wide road with any number of cars
  // A narrow road takes one minute for each hundred cars on it. The bridge takes none.
  let up = 30, over = 0, open = 0; // hundreds of cars on the upper way, and over the bridge; the others take the lower way
  const low = () => ALL - up - over, first = () => up + over, second = () => low() + over;
  const times = () => [first() + WIDE, WIDE + second(), first() + second()];
  const mean = () => { const [a, b, c] = times(); return (up * a + low() * b + over * c) / ALL; };
  /** The way that is fastest for one more car, and the slowest one that is in use. */
  function change() {
    const t = times(), used = [up, low(), over], ways = open ? [0, 1, 2] : [0, 1];
    const best = ways.reduce((a, b) => (t[b] < t[a] ? b : a)), worst = ways.filter((k) => used[k] > 0).reduce((a, b) => (t[b] > t[a] ? b : a));
    if (t[worst] - t[best] < 1.5) return false;
    if (worst === 0) up--; else if (worst === 2) over--;
    if (best === 0) up++; else if (best === 2) over++;
    return true;
  }

  const W = 360, H = 316, A = [26, 160], B = [334, 160], N = [180, 52], S = [180, 268];
  const svg = stage.svg(W, H, 'Two ways between two towns, each of a narrow and a wide road, and a bridge that joins them in the middle');
  const bed = (p, q, wide) => svg.add('path', { d: `M${p}L${q}`, style: `stroke:color-mix(in srgb, var(--muted) 26%, var(--card));stroke-width:${wide}` });
  bed(A, N, 22); bed(N, B, 42); bed(A, S, 42); bed(S, B, 22);
  const plank = svg.add('path', { d: `M${N}L${S}`, style: 'stroke:color-mix(in srgb, var(--accent) 26%, var(--card));stroke-width:26' });
  const gate = svg.add('path', { d: `M168 ${N[1] + 26}l24 0M168 ${S[1] - 26}l24 0`, class: 'c heavy' });
  const flows = ['a', 'a', 'd', 'd', 'e', 'e', 'e'].map((c) => svg.add('path', { class: c, style: 'stroke-linecap:butt' }));
  for (const [x, y] of [A, B]) svg.add('circle', { cx: x, cy: y, r: 15, style: 'fill:var(--text);stroke:var(--card);stroke-width:3' });
  for (const [x, y] of [N, S]) svg.add('circle', { cx: x, cy: y, r: 9, style: 'fill:var(--card);stroke:var(--text);stroke-width:2.5' });
  ['A', 'B'].forEach((t, i) => svg.add('text', { x: [A, B][i][0], y: 165, class: 'middle on' }, t));
  const roads = [[78, 84, 'end'], [286, 72, ''], [76, 246, 'end'], [286, 254, '']].map(([x, y, c]) => svg.add('text', { x, y, class: `strong ${c}` }));
  for (const [x, y, c, t] of [[78, 68, 'end', 'narrow'], [286, 56, '', 'wide'], [76, 264, 'end', 'wide'], [286, 272, '', 'narrow']]) svg.add('text', { x, y, class: c }, t);
  const ends = [svg.add('text', { x: 180, y: 18, class: 'a strong middle' }), svg.add('text', { x: 180, y: 308, class: 'd strong middle' }), svg.add('text', { x: 198, y: 126, class: 'e strong' })];
  const long = svg.add('text', { x: 198, y: 143, class: 'e strong' }), many = svg.add('text', { x: 198, y: 159, class: 'e' }), all = svg.add('text', { x: 198, y: 198, class: 'strong' });
  svg.add('text', { x: 198, y: 181 }, 'average');
  // The point that shares them out hangs between the two ways, near the first town.
  const shareAt = () => [84, 160 - (up - low()) * 0.9];
  const fork = svg.add('path', { class: 'f bold' }), halo = svg.add('circle', { r: 14, class: 'f halo' }), grip = svg.add('circle', { r: 8, class: 'f grip' });

  function draw() {
    const k = 0.5, side = (p, q, off) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * off, (q[0] - p[0]) / l * off]; return `M${round(p[0] + n[0], 1)} ${round(p[1] + n[1], 1)}L${round(q[0] + n[0], 1)} ${round(q[1] + n[1], 1)}`; };
    const show = (i, d, n) => { svg.set(flows[i], { d, style: `stroke-width:${n * k};stroke-linecap:butt` }); svg.show(flows[i], n > 0); };
    // On a shared road the cars for the bridge run beside the others.
    show(0, side(A, N, -over * k / 2), up); show(1, side(N, B, 0), up);
    show(2, side(A, S, 0), low()); show(3, side(S, B, over * k / 2), low());
    show(4, side(A, N, up * k / 2), over); show(5, side(N, S, 0), over); show(6, side(S, B, -low() * k / 2), over);
    svg.show(plank, open); svg.show(gate, !open);
    const t = times();
    svg.set(roads[0], {}, `${first()} min`); svg.set(roads[1], {}, `${WIDE} min`); svg.set(roads[2], {}, `${WIDE} min`); svg.set(roads[3], {}, `${second()} min`);
    svg.set(ends[0], {}, `upper way: ${t[0]} min, ${up * 100} cars`); svg.set(ends[1], {}, `lower way: ${t[1]} min, ${low() * 100} cars`);
    svg.set(ends[2], {}, open ? 'bridge' : ''); svg.set(long, {}, open ? `${t[2]} min` : 'no bridge'); svg.set(many, {}, open ? `${over * 100} cars` : '');
    svg.set(all, {}, `${say(mean(), 1)} min`);
    const [x, y] = shareAt();
    svg.set(fork, { d: `M${A[0] + 18} 160L${x} ${y}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  const pick = stage.motion((s) => { if (!pick.on) return; wait += s; while (wait > 0.07) { wait -= 0.07; if (!change()) { pick.rest(); break; } } stage.update(); }, { go: false });
  let wait = 0;
  stage.drawn(draw);
  const setUp = (n) => { pick.rest(); up = limit(Math.round(n), 0, ALL - over); }, setOver = (n) => { pick.rest(); n = limit(Math.round(n), 0, ALL); up = Math.round((ALL - n) / 2); over = n; };
  stage.handle({
    at: shareAt, way: 'upright', to: (_, y) => setUp(((160 - y) / 0.9 + ALL - over) / 2),
    axes: [{ label: 'Cars on the upper way', min: 0, max: ALL, step: 1, get: () => up, set: setUp, say: (n) => `${n * 100} cars` }],
  });
  const bridge = stage.slider({ label: 'Send over the bridge', color: 'e', min: 0, max: ALL, step: 1, get: () => over, set: setOver, say: (n) => `${n * 100} cars` });
  stage.buttons([
    [() => (open ? 'Close the bridge' : 'Open the bridge'), () => { pick.rest(); open = 1 - open; if (!open) { up += Math.round(over / 2); over = 0; } }],
    ['Each picks the fastest', () => { wait = 0; if (stage.calm) for (let k = 0; k < 200 && change(); k++); else pick.go(); }],
  ]);
  stage.again.push(() => bridge.show(open));
  bridge.show(false);
  const even = () => times()[0] === times()[1];
  return {
    checks: { even: () => !open && even(), bridge: () => open === 1 && over === ALL, less: () => open === 1 && over > 0 && mean() < 65 },
    solve: {
      even: () => { open = over = 0; up = 20; stage.update(); }, bridge: () => { pick.rest(); open = 1; over = ALL; up = 0; stage.update(); },
      less: () => { open = 1; setOver(6); stage.update(); },
    },
    film: { bridge: async (film) => { if (!open) await film.press('Open the bridge', 0.6); await film.press('Each picks the fastest', 3.5); } },
  };
});
