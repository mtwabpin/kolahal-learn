// What air is made of: 100 mL of air go back and forth between two syringes, over hot copper that binds the oxygen. What is left
// can be read off. Each dot is 1 mL of a gas.
visual('chemistry-air-over-copper', (stage) => {
  // In mL of 100, dry and rounded.
  const AIRS = [
    { nitrogen: 78, oxygen: 21, argon: 1, carbon: 0 },
    { nitrogen: 78, oxygen: 17, argon: 1, carbon: 4 },
  ];
  const LEFT = 150, RIGHT = 210, MM = 1.1, Y = 54, TALL = 34, ROD = 20;
  let kind = 0, oxygen = AIRS[0].oxygen, left = 100;

  // ---- The gas ----

  const volume = () => AIRS[kind].nitrogen + AIRS[kind].argon + AIRS[kind].carbon + oxygen;
  const bound = () => AIRS[kind].oxygen - oxygen;
  /** So much gas is in the left syringe now. What passed the copper on the way lost a part of its oxygen. */
  function push(to) {
    const next = limit(to, 0, volume()), passed = Math.abs(next - left) / volume();
    oxygen *= Math.exp(-passed);
    if (oxygen < 0.5) oxygen = 0;
    left = Math.min(next, volume());
  }
  const begin = () => { oxygen = AIRS[kind].oxygen; left = 100; };

  // ---- The drawing ----

  const svg = stage.svg(360, 198, 'Two syringes with a tube of hot copper between them');
  const head = () => LEFT - left * MM, held = () => [head() - ROD, Y];
  svg.add('path', { d: `M${LEFT - 112} ${Y - TALL}H${LEFT}V${Y + TALL}H${LEFT - 112}M${RIGHT + 112} ${Y - TALL}H${RIGHT}V${Y + TALL}H${RIGHT + 112}`, class: 'axis bold' });
  svg.add('path', { d: `M${LEFT} ${Y - 10}H${RIGHT}M${LEFT} ${Y + 10}H${RIGHT}`, class: 'axis bold' });
  for (const v of [0, 50, 100]) {
    svg.add('path', { d: `M${LEFT - v * MM} ${Y + TALL}v6M${RIGHT + v * MM} ${Y + TALL}v6`, class: 'axis' });
    svg.add('text', { x: LEFT - v * MM, y: Y + TALL + 20, class: 'middle' }, v);
    svg.add('text', { x: RIGHT + v * MM, y: Y + TALL + 20, class: 'middle' }, v);
  }
  // A flame under the copper.
  svg.add('path', { d: `M180 ${Y + 20}q16 20 8 32q-8 9 -16 0q-8 -12 8 -32Z`, class: 'b area' });
  svg.add('text', { x: 180, y: Y - 20, class: 'middle' }, 'copper');
  const metal = svg.add('rect', { x: LEFT + 8, y: Y - 5, width: 44, height: 10, rx: 4, class: 'f' });
  const rods = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' }), plates = svg.add('path', { class: 'heavy', style: 'stroke:var(--text);stroke-width:6' });
  const gas = svg.group(), halo = svg.add('circle', { cy: Y, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: Y, r: 8, class: 'e grip' });
  const KEYS = [['nitrogen', 'a', 'nitrogen'], ['oxygen', 'c', 'oxygen'], ['argon', 'f', 'argon'], ['carbon', 'b', 'carbon dioxide']];
  const key = KEYS.map(([, c], i) => {
    const x = [24, 24, 190, 190][i], y = [152, 180, 152, 180][i];
    return [svg.add('circle', { cx: x, cy: y - 5, r: i === 2 ? 3.6 : 4.5, class: `${c} solid plain` }), svg.add('text', { x: x + 14, y, class: c })];
  });
  const COLOR = Object.fromEntries(KEYS.map(([name, c]) => [name, c]));
  /** The dots of 100 mL in an order that looks mixed, always the same. */
  const mixed = (air) => {
    const all = Object.keys(AIRS[0]).flatMap((name) => Array.from({ length: air[name] }, (_, i) => [name, i]));
    let seed = 11;
    for (let i = 99; i > 0; i--) { seed = seed * 16807 % 2147483647; const k = seed % (i + 1); [all[i], all[k]] = [all[k], all[i]]; }
    return all;
  };
  const ORDERS = AIRS.map(mixed);
  function draw() {
    const v = volume(), h = head(), r = RIGHT + (v - left) * MM, there = ORDERS[kind].filter(([name, i]) => name !== 'oxygen' || i < Math.round(oxygen));
    gas.clear();
    there.forEach(([name], i) => {
      // s is where it is in the gas, from the left plunger to the right one.
      const s = (i + 0.5) / there.length * v, x = s < left ? h + s * MM : RIGHT + (s - left) * MM;
      gas.add('circle', { cx: limit(x, s < left ? h + 7 : RIGHT + 4, s < left ? LEFT - 4 : Math.max(RIGHT + 4, r - 7)), cy: Y - 27 + (i * 0.618 % 1) * 54, r: 3.6, class: `${COLOR[name]} solid plain` });
    });
    svg.set(rods, { d: `M${h - ROD} ${Y}H${h}M${r} ${Y}H${Math.min(354, r + ROD)}` });
    svg.set(plates, { d: `M${h - 1} ${Y - 29}V${Y + 29}M${r + 1} ${Y - 29}V${Y + 29}` });
    svg.set(metal, { style: `fill:color-mix(in srgb, black ${Math.round(bound() / AIRS[kind].oxygen * 85)}%, var(--warn))` });
    for (const e of [halo, grip]) svg.set(e, { cx: h - ROD });
    KEYS.forEach(([name, , words], i) => {
      const amount = name === 'oxygen' ? oxygen : AIRS[kind][name];
      for (const e of key[i]) svg.show(e, AIRS[kind][name] > 0);
      svg.set(key[i][1], {}, `${words} ${say(amount, 0)} mL`);
    });
  }
  stage.drawn(draw);
  stage.handle({
    at: held, to: (x) => push((LEFT - ROD - x) / MM), way: 'sideways',
    axes: [{ label: 'Gas in the left syringe', min: 0, max: 100, step: 10, get: () => left, set: push, say: (v) => `${say(v, 0)} mL` }],
  });
  stage.numbers(() => `Gas in both: **${say(volume(), 0)} mL** | ${oxygen ? `[c:oxygen] bound: ${say(bound(), 0)} mL` : 'it gets no less'}`);
  stage.choice({ label: 'The gas', options: ['Fresh air', 'Breathed-out air'], get: () => kind, set: (v) => { kind = v; begin(); } });
  const all = () => { for (let i = 0; i < 8 && oxygen; i++) push(left > 1 ? 0 : 100); };
  const strokes = async (film) => { for (let i = 0; i < 6 && oxygen; i++) await film.move(held(), [left > 50 ? LEFT - ROD : LEFT - ROD - 100 * MM, Y], 0.65); };
  return {
    checks: { once: () => kind === 0 && left < 3 && oxygen < 12, rest: () => kind === 0 && oxygen === 0, breath: () => kind === 1 && oxygen === 0 },
    solve: {
      once: () => { kind = 0; begin(); push(0); stage.update(); },
      rest: () => { if (kind) { kind = 0; begin(); } all(); stage.update(); },
      breath: () => { kind = 1; begin(); all(); stage.update(); },
    },
    film: {
      once: async (film) => { await film.move(held(), [LEFT - ROD, Y], 1.5); },
      rest: strokes,
      breath: async (film) => { await film.set(1, 1); await strokes(film); },
    },
  };
});
