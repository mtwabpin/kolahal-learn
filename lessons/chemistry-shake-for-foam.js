// Hard water and soap: drops of soap go into a bottle, and the finger shakes it. Calcium ions take two soap molecules each and make
// flakes of them. Only soap that is left over gives foam.
visual('chemistry-shake-for-foam', (stage) => {
  const WATERS = [{ name: 'Rain', calcium: 0, sodium: 0 }, { name: 'Hard', calcium: 4, sodium: 0 }, { name: 'Softened', calcium: 0, sodium: 8 }];
  const X = 112, WIDE = 74, TOP = 120, LOW = 274, SWING = 24, FOAM = 3, MOST = 14;
  // soap: drops put in. mixed: how many of them have been shaken in. way: how far the bottle has moved since the last drop.
  let kind = 0, soap = 0, mixed = 0, lift = 0, way = 0;

  // ---- The soap ----

  const bound = () => Math.min(mixed, 2 * WATERS[kind].calcium), free = () => mixed - bound(), foam = () => free() >= FOAM;
  function shake(to) {
    const next = limit(to, -SWING, SWING);
    way += Math.abs(next - lift);
    lift = next;
    if (way > 80) { mixed = soap; way = 0; }
  }

  // ---- The drawing ----

  const svg = stage.svg(360, 304, 'A bottle half full of water, with soap in it'), bottle = svg.group();
  const shape = `M${X - 18} 46V66Q${X - 18} 80 ${X - 40} 88Q${X - WIDE} 98 ${X - WIDE} 120V${LOW - 10}q0 10 10 10H${X + WIDE - 10}q10 0 10 -10V120Q${X + WIDE} 98 ${X + 40} 88Q${X + 18} 80 ${X + 18} 66V46Z`;
  bottle.add('path', { d: `M${X - WIDE} ${TOP + 20}V${LOW - 10}q0 10 10 10H${X + WIDE - 10}q10 0 10 -10V${TOP + 20}Z`, class: 'a plain', style: 'fill:var(--info);fill-opacity:.14' });
  const inside = bottle.group();
  bottle.add('path', { d: shape, class: 'axis bold' });
  bottle.add('circle', { cx: X, cy: 40, r: 14, class: 'e halo' });
  bottle.add('circle', { cx: X, cy: 40, r: 8, class: 'e grip' });
  /** A soap molecule with its head at (x, y) and its tail toward the angle [turn]. */
  function molecule(into, x, y, turn, dull) {
    const q = (d, side) => `${round(x + Math.cos(turn) * d - Math.sin(turn) * side, 1)} ${round(y + Math.sin(turn) * d + Math.cos(turn) * side, 1)}`;
    into.add('path', { d: `M${q(4, 0)}Q${q(9, 5)} ${q(14, 0)}T${q(24, 0)}`, class: `${dull ? 'f' : 'c'} bold` });
    into.add('circle', { cx: x, cy: y, r: 5.5, class: `${dull ? 'f' : 'd'} dot` });
  }
  function ion(into, x, y, c, r, sign) {
    into.add('circle', { cx: x, cy: y, r, class: `${c} dot` });
    into.add('text', { x, y: y + 4, class: 'on middle', style: 'font-size:11px' }, sign);
  }
  // What is what, on the right.
  molecule(svg, 222, 92, 0);
  svg.add('text', { x: 256, y: 97 }, 'soap');
  const key = [
    [() => WATERS[kind].calcium, (g) => { ion(g, 232, 132, 'b', 11, '2+'); g.add('text', { x: 256, y: 137, class: 'b' }, 'calcium ion'); }],
    [() => WATERS[kind].calcium, (g) => { molecule(g, 222, 166, 0.3, true); ion(g, 214, 174, 'b', 8, ''); molecule(g, 222, 182, -0.3, true); g.add('text', { x: 256, y: 179 }, 'flakes: scum'); }],
    [() => WATERS[kind].sodium, (g) => { ion(g, 232, 132, 'a', 8, '+'); g.add('text', { x: 256, y: 137, class: 'a' }, 'sodium ion'); }],
  ].map(([when, make_]) => { const g = svg.group(); make_(g); return [when, g]; });
  const PLACES = [[72, 172], [146, 164], [84, 236], [142, 232], [168, 230], [60, 204], [158, 200], [114, 252], [106, 162], [58, 250], [166, 254], [116, 224]];
  function draw() {
    if (!stage.held) lift = 0;
    svg.set(bottle.root, { transform: `translate(0 ${round(lift, 1)})` });
    inside.clear();
    const { calcium, sodium } = WATERS[kind], level = TOP + 20;
    // Soap that isn't shaken in lies on the water.
    for (let i = 0; i < soap - mixed; i++) molecule(inside, X - 62 + (i % 7) * 20.5, level + 3 + Math.floor(i / 7) * 14, -Math.PI / 2);
    for (let i = 0; i < calcium; i++) {
      const [x, y] = PLACES[i], has = limit(bound() - 2 * i, 0, 2);
      for (let k = 0; k < has; k++) molecule(inside, x + (k ? 12 : -12), y, k ? 0.5 : Math.PI - 0.5, true);
      ion(inside, x, y, 'b', 11, '2+');
    }
    for (let i = 0; i < sodium; i++) ion(inside, ...PLACES[i], 'a', 8, '+');
    // What is free and not at the surface of a bubble swims in the water.
    const swims = Math.min(free(), 2);
    for (let i = 0; i < swims; i++) molecule(inside, 92 + i * 34, 190 + i * 22, 0.6 - i * 1.4);
    if (foam()) {
      const rows = Math.min(4, free() - 1);
      for (let r = 0; r < rows; r++) for (let i = 0; i < 8 - (r > 1 ? 1 : 0) - (r > 2 ? 1 : 0); i++) {
        const wide = [136, 136, 120, 92][r], n = 8 - (r > 1 ? 1 : 0) - (r > 2 ? 1 : 0);
        inside.add('circle', { cx: X - wide / 2 + (i + 0.5) * wide / n + (r % 2 ? 2 : -2), cy: level - 8 - r * 13, r: 7 + (i * 3 + r) % 3, class: 'd', style: 'fill:var(--card);stroke:var(--text);stroke-opacity:.7' });
      }
    }
    for (const [when, g] of key) svg.show(g, when() > 0);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X, 40 + lift], to: (x, y) => shake(y - 40), way: 'upright',
    axes: [{ label: 'Shake the bottle', min: -1, max: 1, step: 1, get: () => lift / SWING, set: (v) => shake(v * SWING), say: () => (foam() ? 'foam' : 'no foam') }],
  });
  stage.numbers(() => {
    const state = soap > mixed ? 'not shaken in yet' : foam() ? '**foam that stays**' : mixed ? 'no foam that stays' : 'no soap';
    return `Drops of soap: **${soap}** | ${bound() ? `${bound()} in flakes | ` : ''}${state}`;
  });
  stage.stepper({ label: 'Soap', min: 0, max: MOST, get: () => soap, set: (v) => { soap = v; mixed = Math.min(mixed, soap); way = 0; } });
  const fill = (v) => { kind = v; [soap, mixed, way] = [0, 0, 0]; };
  stage.choice({ label: 'The water', options: WATERS.map((w) => w.name), get: () => kind, set: fill });
  const go = (k, drops) => () => { fill(k); soap = mixed = drops; stage.update(); };
  const shaking = async (film) => { await film.move([X, 40], [X, 62], 0.3); await film.move([X, 40], [X, 18], 0.3); await film.move([X, 40], [X, 62], 0.3); await film.move([X, 40], [X, 18], 0.3); await film.wait(0.5); };
  const is_ = (k) => () => kind === k && foam() && soap === mixed;
  return {
    checks: { rain: is_(0), hard: is_(1), soft: is_(2) },
    solve: { rain: go(0, 3), hard: go(1, 11), soft: go(2, 3) },
    film: {
      rain: async (film) => { await film.set(1, 3); await shaking(film); },
      hard: async (film) => { await film.set(2, 1); await film.set(1, 11); await shaking(film); },
      soft: async (film) => { await film.set(2, 2); await film.set(1, 3); await shaking(film); },
    },
  };
});
