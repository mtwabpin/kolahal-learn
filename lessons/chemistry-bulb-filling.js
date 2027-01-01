// Noble gases: an old light bulb that is filled with air, with argon or with nothing, and switched on by its cord. Oxygen takes
// the hot wire apart, in an empty bulb the wire's metal goes to the glass, and argon does neither.
visual('chemistry-bulb-filling', (stage) => {
  const C = [150, 124], R = 96, CORD = [312, 70], PULL = 44, COUNT = 15, WIRE = 118;
  let gas = 0, on = false, passed = 0, cord = 0, pulled = false;
  const LASTS = [1.6, 4, 3]; // seconds until it is seen what becomes of it: air, empty, argon
  const burnt = () => gas === 0 && passed >= LASTS[0], dark = () => (gas === 1 ? Math.min(1, passed / LASTS[1]) : 0), seen = () => passed >= LASTS[gas];
  let balls;
  function fill(v) {
    [gas, on, passed] = [v, false, 0];
    balls = v === 1 ? [] : Array.from({ length: COUNT }, (_, i) => {
      const a = i * 2.39996, r = 20 + 60 * Math.sqrt((i + 0.5) / COUNT), b = i * 1.7 + 0.6;
      // In air one molecule in five is oxygen: these three, which are apart from each other.
      return { x: C[0] + r * Math.cos(a), y: C[1] + r * Math.sin(a), vx: 70 * Math.cos(b), vy: 70 * Math.sin(b), turn: i, oxygen: v === 0 && [2, 6, 8].includes(i) };
    });
  }
  fill(0);
  function press() { on = !on && !burnt(); if (!on) return; if (gas !== 1) passed = 0; if (stage.calm) passed = LASTS[gas]; else run.go(); }
  function settle() {
    if (cord > PULL * 0.6 && !pulled) { pulled = true; press(); }
    if (!stage.held) [cord, pulled] = [0, false];
  }

  const svg = stage.svg(360, 306, 'A light bulb with a thin wire in it, and a cord to switch it on');
  const GLASS = `M${C[0] - 27} 232C${C[0] - 27} 206 ${C[0] - R} 190 ${C[0] - R} ${C[1]}A${R} ${R} 0 0 1 ${C[0] + R} ${C[1]}C${C[0] + R} 190 ${C[0] + 27} 206 ${C[0] + 27} 232`;
  const clip = svg.add('clipPath', { id: 'bulb-glass' });
  clip.append(svg.add('path', { d: GLASS }));
  const within = svg.group({ 'clip-path': 'url(#bulb-glass)' });
  const glow = [1.1, 0.62, 0.34].map((k) => within.add('circle', { cx: C[0], cy: C[1] - 4, r: R * k, class: 'b solid plain' }));
  const inside = svg.group();
  const soot = within.add('circle', { cx: C[0], cy: C[1], r: R - 7, style: 'stroke:var(--text);stroke-width:14' });
  svg.add('path', { d: GLASS, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('path', { d: `M${C[0] - 9} 232L${C[0] - 34} ${WIRE}M${C[0] + 9} 232L${C[0] + 34} ${WIRE}`, class: 'bold', style: 'stroke:var(--muted)' });
  svg.add('rect', { x: C[0] - 30, y: 232, width: 60, height: 42, rx: 6, style: 'fill:var(--muted);stroke:none' });
  svg.add('path', { d: `M${C[0] - 30} 246h60M${C[0] - 30} 260h60`, style: 'stroke:var(--card);stroke-width:2.5' });
  svg.add('rect', { x: C[0] - 14, y: 274, width: 28, height: 10, rx: 4, style: 'fill:var(--text);stroke:none' });
  const coil = (from, to) => { let d = `M${C[0] + from} ${WIRE}`; for (let x = from; x < to - 1; x += 8.5) d += `q2 -11 4.25 0t4.25 0`; return d; };
  const wire = svg.add('path', { class: 'heavy' });
  const thread = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' }), knob = svg.add('circle', { cx: CORD[0], r: 10, class: 'e grip' }), ring = svg.add('circle', { cx: CORD[0], r: 17, class: 'e halo' });
  svg.add('path', { d: `M${CORD[0] - 16} 14h32`, class: 'heavy', style: 'stroke:var(--text)' });
  const cordWord = svg.add('text', { x: CORD[0], class: 'middle' });
  const hint = svg.add('text', { x: C[0], y: C[1] - 44, class: 'middle' }, 'nothing in it');
  function draw() {
    settle();
    const lit = on && !burnt(), fade = 1 - 0.55 * dark();
    glow.forEach((e, i) => { svg.show(e, lit); svg.set(e, { style: `fill-opacity:${[0.16, 0.25, 0.5][i] * fade}` }); });
    inside.clear();
    for (const b of balls) {
      if (gas === 2) { inside.add('circle', { cx: b.x, cy: b.y, r: 8, class: 'd solid', style: 'stroke:var(--card);stroke-width:1.5' }); continue; }
      const c = Math.cos(b.turn) * 5.5, s = Math.sin(b.turn) * 5.5;
      // Oxygen has used itself up on the wire when it has burnt through: what is left is a white smoke of metal and oxygen.
      for (const k of [-1, 1]) inside.add('circle', { cx: b.x + k * c, cy: b.y + k * s, r: 6.5, class: `${b.oxygen ? 'c' : 'a'} solid`, style: `stroke:var(--card);stroke-width:1.5${b.oxygen ? '' : ';fill-opacity:.55'}` });
      if (b.oxygen && burnt()) inside.add('circle', { cx: b.x - s * 1.3, cy: b.y + c * 1.3, r: 4.5, class: 'f dot', style: 'stroke-width:1.5' });
    }
    // Metal that has left the wire and sits on the glass.
    for (let k = 0; k < 30 * dark(); k++) { const a = k * 2.39996; inside.add('circle', { cx: C[0] + (R - 7) * Math.cos(a), cy: C[1] + (R - 7) * Math.sin(a), r: 3.5, class: 'f solid plain' }); }
    svg.set(soot, { style: `stroke:var(--text);stroke-width:14;stroke-opacity:${0.3 * dark()}` });
    svg.show(hint, gas === 1);
    svg.set(wire, { d: burnt() ? `${coil(-34, -12)}${coil(17, 34)}` : coil(-34, 34), class: lit ? 'b heavy' : 'f heavy', style: dark() > 0.9 ? 'stroke-width:2.5' : '' });
    svg.set(thread, { d: `M${CORD[0]} 14V${CORD[1] + cord - 10}` });
    for (const e of [knob, ring]) svg.set(e, { cy: CORD[1] + cord });
    svg.set(cordWord, { y: CORD[1] + cord + 36 }, on ? 'light on' : 'light off');
  }
  const run = stage.motion((s) => {
    if (!on) { run.rest(); return; }
    const before = seen();
    passed += s;
    for (const b of balls) {
      b.x += b.vx * s;
      b.y += b.vy * s;
      b.turn += s * 2;
      const dx = b.x - C[0], dy = b.y - C[1], l = Math.hypot(dx, dy), out = (b.vx * dx + b.vy * dy) / l;
      if (l > R - 12 && out > 0) { b.vx -= 2 * out * dx / l; b.vy -= 2 * out * dy / l; }
      // At the wire they turn back too.
      if (Math.abs(dx) < 40 && Math.abs(b.y - WIRE) < 13 && b.vy * (WIRE - b.y) > 0) b.vy = -b.vy;
    }
    if (burnt()) on = false;
    if (seen() !== before || burnt()) stage.update(); else draw();
    // The picture comes to rest when everything has been seen.
    if (passed > LASTS[gas] + 5) run.rest();
  }, { go: false });
  stage.drawn(draw);
  stage.handle({ at: () => [CORD[0], CORD[1] + cord], way: 'upright', to: (x, y) => { cord = limit(y - CORD[1], 0, PULL); }, axes: [{ label: 'Pull the cord', min: 0, max: 1, step: 1, get: () => Number(on), set: (v) => { if (!!v !== on) press(); }, say: (v) => (v ? 'on' : 'off') }] });
  stage.numbers(() => {
    if (burnt()) return 'The wire has **burnt through**';
    if (!passed) return ['[a:Nitrogen] and [c:oxygen] are in it', 'The air was pumped out', '[d:Argon] is in it: single atoms'][gas];
    if (!seen()) return on ? 'The wire glows' : 'The light is off';
    return gas === 1 ? 'The wire gets thin, and the **glass dark**' : `The glass is **clear**${on ? ', and it goes on glowing' : ''}`;
  });
  stage.choice({ label: 'What is in the bulb', options: ['Air', 'Nothing', 'Argon'], get: () => gas, set: fill });
  stage.buttons([['New bulb', () => fill(gas)]]);
  const light = (v) => () => { fill(v); on = v !== 0; passed = LASTS[v]; stage.update(); };
  const film = (v) => async (film) => { if (gas !== v) await film.press(['Air', 'Nothing', 'Argon'][v], 0.3); await film.move(CORD, [CORD[0], CORD[1] + PULL], 0.5); await film.wait(LASTS[v] + 0.4); };
  return {
    checks: { air: burnt, empty: () => gas === 1 && seen(), argon: () => gas === 2 && on && seen() },
    solve: { air: light(0), empty: light(1), argon: light(2) },
    film: { air: film(0), empty: film(1), argon: film(2) },
  };
});
