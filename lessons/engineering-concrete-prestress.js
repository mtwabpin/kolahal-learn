// A concrete beam with a steel tendon that presses it together. A finger pulls the tendon down in the middle of the span, and the stresses of pressing and load are added up beside each other.
visual('engineering-concrete-prestress', (stage) => {
  // 300 by 600 mm, 12 m long. Own weight 4.5 kN/m, and a load of 5.5 kN/m. kN, mm, MPa, pull is +.
  const B = 300, HIGH = 600, LONG = 12, OWN = 4.5, MORE = 5.5, AREA = B * HIGH, WS = B * HIGH ** 2 / 6;
  let force = 600, low = 0, loaded = 1;
  const moment = () => (OWN + loaded * MORE) * LONG ** 2 / 8; // in the middle, kN·m
  const even = () => -force * 1000 / AREA, turn = () => force * 1000 * low / WS, load = () => moment() * 1e6 / WS;
  /** Stress at the top and at the bottom: from the tendon, from the load, and both. */
  const press = () => [even() + turn(), even() - turn()], bent = () => [-load(), load()], sum = () => press().map((v, i) => v + bent()[i]);

  const W = 360, H = 318, X0 = 24, WIDE = 312, TOP = 56, TALL = 66, svg = stage.svg(W, H, 'A beam with a tendon in it, and under it the stress over its height in the middle of the span');
  const loads = Array.from({ length: 13 }, () => svg.arrow('b')), rail = svg.add('path', { class: 'b bold' }), weight = svg.add('text', { x: 180, y: 16, class: 'middle b' });
  const beam = svg.add('path', { class: 'f area' }), gaps = svg.add('path', { class: 'c bold', style: 'fill:none' }), tendon = svg.add('path', { class: 'e heavy', style: 'fill:none' }), ends = [svg.arrow('a heavy'), svg.arrow('a heavy')];
  for (const x of [X0 + 8, X0 + WIDE - 8]) svg.add('path', { d: `M${x} ${TOP + TALL + 2}l-9 15h18Z`, class: 'd area' });
  const halo = svg.add('circle', { cx: 180, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 180, r: 8, class: 'e grip' });
  // Three pictures of the stress: an upright line is the height of the beam, left of it pressed, right of it pulled.
  const SY = 192, SH = 84, PX = 1.95, AT = [76, 176, 302], group = svg.group();
  for (const [i, t] of ['tendon', 'load', 'together'].entries()) svg.add('text', { x: AT[i] - (i === 1 ? 0 : 14), y: SY - 12, class: `middle${i === 2 ? ' strong' : ''}` }, t);
  svg.add('text', { x: 130, y: SY + SH / 2 + 7, class: 'middle strong', style: 'font-size:20px' }, '+');
  svg.add('text', { x: 224, y: SY + SH / 2 + 7, class: 'middle strong', style: 'font-size:20px' }, '=');
  stage.drawn(() => {
    // It bends by the difference between the moment of the load and that of the tendon. Both are parabolas along the beam.
    const rise = (moment() - force * low / 1000) * 0.055, s = (x) => 1 - ((x - 180) / (WIDE / 2)) ** 2, y = (x, v) => TOP + v * TALL + rise * s(x), xs = Array.from({ length: 41 }, (_, k) => X0 + WIDE * k / 40);
    const p = (x, v) => `${round(x, 1)} ${round(y(x, v), 1)}`, deep = (x) => 0.5 + low / HIGH * s(x);
    svg.set(beam, { d: `M${xs.map((x) => p(x, 0)).join('L')}L${[...xs].reverse().map((x) => p(x, 1)).join('L')}Z` });
    svg.set(tendon, { d: `M${xs.map((x) => p(x, deep(x))).join('L')}` });
    const push = 6 + force * 0.006;
    ends[0].to(X0 - push - 4, y(X0, 0.5), X0 + 2, y(X0, 0.5), 9);
    ends[1].to(X0 + WIDE + push + 4, y(X0, 0.5), X0 + WIDE - 2, y(X0, 0.5), 9);
    loads.forEach((a, k) => { const x = X0 + WIDE * k / 12; a.to(x, 24, x, y(x, 0) - 3, 6); a.show(!!loaded); });
    svg.set(rail, { d: loaded ? `M${X0} 24H${X0 + WIDE}` : '' });
    svg.set(weight, {}, loaded ? 'load and own weight' : 'own weight only');
    for (const e of [halo, grip]) svg.set(e, { cy: y(180, deep(180)) });
    const [t, b] = sum(), crack = (top, v) => [-60, -30, 0, 30, 60].map((d) => `M${p(180 + d, top ? 0 : 1)}L${p(180 + d + 1, top ? v : 1 - v)}`).join('');
    // How far up the pull reaches. Above 2.9 MPa it would crack.
    const part = (v, w) => (v > 0 ? (w < 0 ? v / (v - w) : 1) : 0);
    svg.set(gaps, { d: (t > 2.9 ? crack(true, part(t, b) * 0.9) : '') + (b > 2.9 ? crack(false, part(b, t) * 0.9) : '') });
    group.clear();
    [press(), bent(), [t, b]].forEach(([u, v], i) => {
      const x = AT[i], k = (q) => x + q * PX, mid = u * v < 0 ? SY + SH * u / (u - v) : null, piece = (d, pull) => group.add('path', { d, class: `${pull ? 'c' : 'a'} area` });
      if (mid === null) piece(`M${x} ${SY}H${k(u)}L${k(v)} ${SY + SH}H${x}Z`, u > 0 || v > 0);
      else { piece(`M${x} ${SY}H${k(u)}L${x} ${mid}Z`, u > 0); piece(`M${x} ${mid}L${k(v)} ${SY + SH}H${x}Z`, v > 0); }
      group.add('path', { d: `M${x} ${SY - 4}V${SY + SH + 4}`, class: 'f bold' });
      if (i < 2) return;
      const say1 = (q) => (Math.abs(q) < 0.05 ? '0' : say(q, 1)), color = (q) => (q > 0.05 ? 'c' : 'a');
      group.add('text', { x: 356, y: SY + 5, class: `end strong ${color(t)}` }, say1(t));
      group.add('text', { x: 356, y: SY + SH + 5, class: `end strong ${color(b)}` }, say1(b));
    });
  });
  svg.add('text', { x: 24, y: 312, class: 'a' }, '← pressed');
  svg.add('text', { x: 110, y: 312, class: 'c' }, 'pulled →');
  svg.add('text', { x: 356, y: 312, class: 'end' }, 'stress in MPa');
  stage.numbers(() => { const [t, b] = sum(), m = Math.max(t, b); return `[e:tendon] ${low} mm below the middle | ${m > 0.05 ? `[c:pull at the ${b > t ? 'bottom' : 'top'}] ${say(m, 1)} MPa` : '[a:pressed everywhere]'}`; });
  const set = (v) => { low = limit(snap(v, 20), 0, 240); };
  stage.handle({ at: () => [180, TOP + (0.5 + low / HIGH) * TALL + (moment() - force * low / 1000) * 0.055], to: (x, y) => { const m = moment() * 0.055; set((y - TOP - TALL / 2 - m) / (TALL / HIGH - force * 0.000055)); }, way: 'upright', axes: [{ label: 'Tendon below the middle', min: 0, max: 240, step: 20, get: () => low, set, say: (v) => `${v} mm` }] });
  stage.slider({ label: 'Force of the tendon', color: 'a', min: 0, max: 2000, step: 50, get: () => force, set: (v) => { force = v; }, say: (v) => `${say(v)} kN` });
  stage.choice({ label: 'Load on the beam', options: ['Own weight only', 'With load'], get: () => loaded, set: (i) => { loaded = i; } });
  const solve = (f, e, l) => () => { [force, low, loaded] = [f, e, l]; stage.update(); }, none = () => Math.max(...sum()) < 0.01;
  return {
    checks: { center: () => !stage.held && loaded === 1 && low === 0 && none(), lower: () => !stage.held && loaded === 1 && force <= 900 && none(), lifted: () => !stage.held && loaded === 0 && sum()[0] > 0.5 },
    solve: { center: solve(1800, 0, 1), lower: solve(900, 120, 1), lifted: solve(900, 240, 0) },
  };
});
