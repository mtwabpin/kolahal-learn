// The ear: two tones make one wavy line of air pressure. In the spiral of the inner ear each tone swings a place of its own,
// so what was mixed comes apart. A finger moves the tones, or reads from the spiral which ones an unknown sound has.
visual('biology-ear-spiral', (stage) => {
  const LOW = 60, HIGH = 8000, UNKNOWN = [2400, 200], TURNS = 2.6;
  const tones = [1000, 240];
  let unknown = 0, time = 0;

  // ---- The ear ----

  /** Where on the membrane a tone swings most: 0 at the innermost end, 1 at the entrance (Greenwood's formula for people). */
  const placeOf = (f) => Math.log10(f / 165.4 + 0.88) / 2.1;
  /** How much a tone moves a place: the wave comes from the entrance, grows, and ends soon after its own place. */
  const reach = (x, own) => (x > own ? Math.exp(-(((x - own) / 0.055) ** 1.3)) : Math.exp(-(((x - own) / 0.016) ** 2)));
  const swing = (x, own) => reach(x, own) * Math.cos(TAU * ((x - own) / 0.06 + time));
  const played = () => (unknown ? UNKNOWN : tones);
  const together = () => Math.abs(placeOf(tones[0]) - placeOf(tones[1])) < 0.03;
  const found = () => UNKNOWN.every((u) => tones.some((t) => Math.abs(t / u - 1) < 1e-6));

  /** A part of the row (0 to 1) as a tone. Near a tone of the unknown sound it goes there, so that the two lines are really the same. */
  const toneAt = (part, near) => { const f = LOW * (HIGH / LOW) ** limit(part, 0, 1); return (unknown && UNKNOWN.find((u) => near(f, u))) || f; };
  const byFinger = (f, u) => Math.abs(placeOf(f) - placeOf(u)) < 0.016, byKey = (f, u) => Math.abs(Math.log(f / u) / Math.log(HIGH / LOW)) < 0.005;

  // ---- The drawing ----

  const W = 360, H = 322, X = 184, Y = 142, WAVE = 28;
  const svg = stage.svg(W, H, 'Above, the wavy line of a sound. In the middle, the spiral of the inner ear. Below, two tones from low to high');
  /** The spiral: its places by the length along it, from the entrance on the left to the middle. */
  const radius = (t) => 76 - 60 * t, spiral = [];
  { let l = 0; for (let k = 0; k <= 1600; k++) { const t = k / 1600; if (k) l += radius(t) * TURNS * TAU / 1600; spiral.push([l, t]); } for (const p of spiral) p[0] /= l; }
  function at(x) {
    const s = 1 - x, [, t] = spiral.find(([l]) => l >= s - 1e-9) ?? spiral.at(-1), a = Math.PI - t * TURNS * TAU;
    return { x: X + radius(t) * Math.cos(a), y: Y + radius(t) * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
  }
  const COUNT = 190, bars = Array.from({ length: COUNT }, (_, i) => { const x = i / (COUNT - 1); return { x, half: 5.5 - 3 * x, o: at(x) }; });

  const sound = svg.add('path', { class: 'b', style: 'stroke-width:2' }), mine = svg.add('path', { class: 'e', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M${X - 76} 62V${Y}`, class: 'f', style: 'stroke-width:20;stroke-opacity:.16;stroke-linecap:butt' });
  const tube = Array.from({ length: 200 }, (_, i) => at(1 - i / 199));
  svg.add('path', { d: tube.map((p, i) => `${i ? 'L' : 'M'}${round(p.x, 1)} ${round(p.y, 1)}`).join(''), class: 'f', style: 'stroke-width:20;stroke-opacity:.16;stroke-linecap:butt' });
  svg.arrow('f bold').to(X - 76, 58, X - 76, 82, 9);
  svg.add('text', { x: X - 94, y: 122, class: 'end' }, 'the sound');
  svg.add('text', { x: X - 94, y: 138, class: 'end' }, 'comes in');
  for (const f of [8000, 4000]) { const p = at(placeOf(f)); svg.add('text', { x: p.x + p.nx * 17, y: p.y + p.ny * 17 + 5, class: p.nx < -0.3 ? 'end' : p.nx > 0.3 ? '' : 'middle' }, `${f} Hz`); }
  svg.add('text', { x: 356, y: 158, class: 'end' }, 'innermost:');
  svg.add('text', { x: 356, y: 174, class: 'end' }, 'the lowest');
  svg.add('path', { d: `M290 158L${X + 6} ${Y + 1}`, class: 'f dashed' });
  const lines = ['f', 'b', 'a', 'c'].map((c, i) => svg.add('path', { class: c, style: `stroke-width:${i ? 3 : 1.6};${i ? '' : 'stroke-opacity:.75'}` }));
  const names = ['a', 'c'].map((c, i) => { const g = svg.group(); g.add('circle', { cx: 0, cy: 0, r: 8.5, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1.5' }); g.add('text', { x: 0, y: 4.5, class: 'middle on' }, 'AB'[i]); return g; });

  // The two tones, from low to high.
  const LEFT = 26, RIGHT = 338, ROWS = [246, 298], xOf = (f) => LEFT + Math.log(f / LOW) / Math.log(HIGH / LOW) * (RIGHT - LEFT);
  for (const f of [100, 1000]) svg.add('text', { x: xOf(f), y: 276.5, class: 'middle' }, `${f} Hz`);
  svg.add('text', { x: LEFT - 12, y: 276.5 }, 'low');
  svg.add('text', { x: RIGHT + 12, y: 276.5, class: 'end' }, 'high');
  const knobs = ROWS.map((y, i) => {
    const c = 'ac'[i];
    svg.add('path', { d: `M${LEFT} ${y}H${RIGHT}`, class: 'grid', style: 'stroke-width:6' });
    return [svg.add('circle', { cy: y, r: 18, class: `${c} halo` }), svg.add('circle', { cy: y, r: 12, class: `${c} grip` }), svg.add('text', { y: y + 5, class: 'middle on' }, 'AB'[i])];
  });

  const line = (list) => { let d = ''; for (let px = 8; px <= 352; px += 0.5) { const t = (px - 8) / 344 * 0.01; d += `${d ? 'L' : 'M'}${px} ${(WAVE - 11 * list.reduce((sum, f) => sum + Math.sin(TAU * f * t), 0)).toFixed(1)}`; } return d; };
  function membrane() {
    const own = played().map(placeOf), d = ['', '', '', ''];
    for (const b of bars) {
      const [p, q] = own.map((o) => reach(b.x, o)), move = own.reduce((sum, o) => sum + swing(b.x, o), 0) * 7;
      const k = Math.max(p, q) < 0.12 ? 0 : unknown ? 1 : p > q ? 2 : 3;
      const from = move - b.half, to = move + b.half, o = b.o;
      d[k] += `M${(o.x + o.nx * from).toFixed(1)} ${(o.y + o.ny * from).toFixed(1)}L${(o.x + o.nx * to).toFixed(1)} ${(o.y + o.ny * to).toFixed(1)}`;
    }
    lines.forEach((l, k) => svg.set(l, { d: d[k] }));
  }
  function draw() {
    svg.set(sound, { d: line(played()) });
    svg.set(mine, { d: unknown ? line(tones) : '' });
    membrane();
    tones.forEach((f, i) => {
      const p = at(placeOf(f)), out = together() && i ? -13 : 0;
      svg.set(names[i].root, { transform: `translate(${round(p.x + p.nx * out)} ${round(p.y + p.ny * out)})`, opacity: unknown ? 1 : 0.95 });
      knobs[i].forEach((e, k) => svg.set(e, { [k < 2 ? 'cx' : 'x']: xOf(f) }));
    });
  }
  const hertz = (f) => `${Math.round(f / (f < 300 ? 5 : f < 1000 ? 10 : 50)) * (f < 300 ? 5 : f < 1000 ? 10 : 50)} Hz`;
  stage.drawn(draw);
  stage.numbers(() => `[a:A] **${hertz(tones[0])}** | [c:B] **${hertz(tones[1])}** | ${unknown ? (found() ? 'both found' : '[b:unknown sound]') : together() ? 'one place swings' : 'two places swing'}`);
  tones.forEach((_, i) => stage.handle({
    at: () => [xOf(tones[i]), ROWS[i]], way: 'sideways',
    to: (x) => { tones[i] = toneAt((x - LEFT) / (RIGHT - LEFT), byFinger); },
    axes: [{ label: `Tone ${'AB'[i]}, from low to high`, min: 0, max: 1, step: 0.01, get: () => Math.log(tones[i] / LOW) / Math.log(HIGH / LOW), set: (v) => { tones[i] = toneAt(v, byKey); }, say: () => hertz(tones[i]) }],
  }));
  stage.choice({ label: 'What the ear hears', options: ['Your two tones', 'An unknown sound'], get: () => unknown, set: (i) => { unknown = i; } });
  stage.motion((s) => { time = (time + s * 0.7) % 1; membrane(); });
  const go = (a, b, u) => () => { tones[0] = a; tones[1] = b; unknown = u; stage.update(); };
  return {
    checks: { deep: () => !unknown && Math.min(...tones) < 92.5, one: () => !unknown && together(), unknown: () => unknown === 1 && found() },
    solve: { deep: go(1000, 75, 0), one: go(320, 330, 0), unknown: go(2400, 200, 1) },
  };
});
