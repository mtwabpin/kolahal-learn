// Alkali metals: five metals of one group to drop into water, and the atom of each. The further out its one outer electron is,
// the more quickly the metal gives it away, and the more violent it gets.
visual('chemistry-metals-in-water', (stage) => {
  // lasts: how many seconds it takes here. fire: the class of its flame, for those whose gas burns by itself.
  const METALS = [
    { symbol: 'Li', name: 'Lithium', shells: 2, lasts: 5, does: 'fizzes calmly' },
    { symbol: 'Na', name: 'Sodium', shells: 3, lasts: 3.5, does: 'melts to a ball and races about' },
    { symbol: 'K', name: 'Potassium', shells: 4, lasts: 2.4, fire: 1, does: 'catches fire at once' },
    { symbol: 'Rb', name: 'Rubidium', shells: 5, lasts: 1.4, fire: 1.5, burst: true, does: 'bursts into flames' },
    { symbol: 'Cs', name: 'Cesium', shells: 6, lasts: 1, fire: 1.9, burst: true, does: 'explodes' },
  ];
  const X = (i) => 36 + i * 72, HOME = 40, LEFT = 12, RIGHT = 214, TOP = 172, FLOOR = 296, ATOM = [290, 192], R = (n) => 8 + n * 9.5;
  let held = null, at = null, metal = 1, passed = null; // passed: seconds since the metal fell in, or null before
  const LILAC = 'var(--link, var(--accent))';
  const part = () => (passed === null ? 0 : Math.min(1, passed / METALS[metal].lasts)), over = () => passed !== null && part() === 1;
  function drop(i) { metal = i; passed = 0; if (stage.calm) passed = METALS[i].lasts; else run.go(); }
  function settle() {
    if (stage.held || held === null) return;
    const i = held, [x, y] = at;
    held = null;
    if (x < RIGHT + 30 && y > 96) drop(i);
  }

  const svg = stage.svg(360, 304, 'Five pieces of metal, a tank of water, and an atom with its shells');
  const pieces = METALS.map((m, i) => {
    svg.add('rect', { x: X(i) - 15, y: HOME - 15, width: 30, height: 30, rx: 7, class: 'grid' });
    const g = svg.group();
    g.add('rect', { x: -15, y: -15, width: 30, height: 30, rx: 7, class: 'f solid plain' });
    g.add('text', { y: 5, class: 'middle on' }, m.symbol);
    g.add('circle', { r: 23, class: 'e halo' });
    return g;
  });
  const water = svg.add('path', { d: `M${LEFT} ${TOP}H${RIGHT}V${FLOOR - 8}q0 8 -8 8H${LEFT + 8}q-8 0 -8 -8Z`, class: 'a area plain' });
  const tint = svg.add('path', { d: `M${LEFT} ${TOP}H${RIGHT}V${FLOOR - 8}q0 8 -8 8H${LEFT + 8}q-8 0 -8 -8Z`, class: 'plain', style: `fill:${LILAC}` });
  svg.add('path', { d: `M${LEFT - 3} ${TOP - 50}V${FLOOR - 8}q0 11 11 11H${RIGHT - 8}q11 0 11 -11V${TOP - 50}`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  const scene = svg.group(), atom = svg.group(), says = svg.add('text', { x: (LEFT + RIGHT) / 2, y: FLOOR - 12, class: 'middle', style: 'fill:var(--text)' });
  /** What is seen in the water at the part p of the reaction. */
  function play(m, p) {
    const t = passed ?? 0, x = (LEFT + RIGHT) / 2 + (m.symbol === 'Li' ? 14 * Math.sin(t) : 66 * Math.sin(t * 3.1) * Math.min(1, t * 2)) * (stage.calm ? 0.5 : 1), size = 11 * Math.sqrt(1 - p * 0.9);
    if (m.fire) scene.add('path', { d: `M${x - 15 * m.fire} ${TOP - 2}Q${x - 20 * m.fire} ${TOP - 30 * m.fire} ${x + 3 * Math.sin(t * 15)} ${TOP - Math.min(74, 54 * m.fire)}Q${x + 20 * m.fire} ${TOP - 28 * m.fire} ${x + 15 * m.fire} ${TOP - 2}Z`, class: 'plain', style: `fill:${LILAC};fill-opacity:.75` });
    if (m.burst) for (let k = 0; k < 11; k++) { const a = Math.PI * (k + 0.5) / 11, r = (20 + 34 * m.fire * Math.max(p, 0.55)) * (k % 2 ? 1 : 0.78); scene.add('line', { x1: x - 16 * Math.cos(a), y1: TOP - 4 - 16 * Math.sin(a), x2: x - r * 1.25 * Math.cos(a), y2: TOP - 4 - Math.min(r, 74) * Math.sin(a), class: `${k % 2 ? 'b' : 'c'} bold` }); }
    // The gas, hydrogen: more of it at once the quicker it goes.
    const count = Math.round(7 + 9 / m.lasts);
    for (let k = 0; k < count; k++) { const q = (k * 0.618 + t * 1.3) % 1; scene.add('circle', { cx: x - 20 + k * 17 % 41, cy: TOP + 9 - q * 40, r: 2.5 + k % 3, class: 'd' }); }
    scene.add(m.shells === 2 ? 'rect' : 'circle', m.shells === 2 ? { x: x - size, y: TOP - size, width: 2 * size, height: 1.5 * size, rx: 3, class: 'f dot' } : { cx: x, cy: TOP - size * 0.4, r: size, class: 'f dot' });
  }
  function draw() {
    settle();
    const m = METALS[metal], p = part(), gone = p > 0.45;
    pieces.forEach((g, i) => { const [x, y] = held === i ? at : [X(i), HOME]; svg.set(g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` }); });
    scene.clear();
    // With the animations off, the middle of it stays to be seen.
    if (stage.calm && passed !== null) play(m, 0.45); else if (passed !== null && !over()) play(m, p);
    svg.set(tint, { style: `fill:${LILAC};fill-opacity:${0.35 * p}` });
    svg.set(says, {}, passed === null ? 'water' : over() ? `water with ${m.symbol}⁺ and OH⁻` : '');
    atom.clear();
    for (let n = 1; n <= m.shells; n++) atom.add('circle', { cx: ATOM[0], cy: ATOM[1], r: R(n), class: n === m.shells && gone ? 'grid dashed' : 'f', style: n === m.shells && gone ? 'stroke-width:1.5' : 'stroke-opacity:.6' });
    atom.add('circle', { cx: ATOM[0], cy: ATOM[1], r: 7, class: 'c solid plain' });
    if (!gone) {
      const r = R(m.shells), a = -2.3;
      atom.add('circle', { cx: ATOM[0] + r * Math.cos(a), cy: ATOM[1] + r * Math.sin(a), r: 6, class: 'a dot' });
    }
    atom.add('text', { x: ATOM[0], y: 284, class: 'middle strong' }, gone ? `${m.symbol}⁺` : m.symbol);
    atom.add('text', { x: ATOM[0], y: 300, class: 'middle' }, gone ? 'electron gone' : `electron in shell ${m.shells}`);
  }
  const run = stage.motion((s) => { if (passed === null || over()) { run.rest(); return; } passed += s; stage.update(); }, { go: false });
  stage.drawn(draw);
  METALS.forEach((m, i) => stage.handle({
    at: () => (held === i ? at : [X(i), HOME]), to: (x, y) => { held = i; at = [limit(x, 18, 342), limit(y, 26, 250)]; },
    axes: [{ label: `${m.name}: put a piece into the water`, min: 0, max: 1, step: 1, get: () => Number(passed !== null && metal === i), set: (v) => { if (v) drop(i); }, say: (v) => (v ? 'in the water' : 'dry') }],
  }));
  stage.numbers(() => { const m = METALS[metal]; return passed === null ? 'Nothing is in the water yet' : `**${m.name}** ${m.does}`; });
  const was = (s) => () => METALS[metal].symbol === s && over(), put = (i) => () => { drop(i); passed = METALS[i].lasts; stage.update(); };
  const film = (i) => async (film) => { await film.move([X(i), HOME], [112, 150], 0.9); await film.wait(METALS[i].lasts + 0.3); };
  return {
    checks: { sodium: was('Na'), calmest: was('Li'), fire: was('K') },
    solve: { sodium: put(1), calmest: put(0), fire: put(2) },
    film: { sodium: film(1), calmest: film(0), fire: film(2) },
  };
});
