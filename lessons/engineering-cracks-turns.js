// A rod that turns under a load, so that each side is pulled and pressed in turn. Each test ends as a point: how often it was loaded until it broke.
visual('engineering-cracks-turns', (stage) => {
  // Two materials: tensile strength and yield strength in MPa, and the lines of a first estimate. Steel: 0.9 of its strength at 1000 turns, and a limit at half of it from 1 million on.
  // The aluminum alloy 6061-T6: 0.9 of its strength at 1000 turns, 97 MPa at 500 million, and no limit.
  const line = (s1, n1, s2, n2) => { const k = Math.log(n2 / n1) / Math.log(s1 / s2); return (s) => n1 * (s1 / s) ** k; };
  const KINDS = [{ name: 'Steel', yields: 250, limit: 200, life: line(360, 1e3, 200, 1e6) }, { name: 'Aluminum', yields: 270, limit: 0, life: line(279, 1e3, 97, 5e8) }], LAST = 5e8;
  const SPREAD = [0.1, -0.16, 0.05, -0.05, 0.2, -0.1, 0.14, -0.02, -0.2, 0.08]; // how far each rod is from the line, in powers of ten: chosen, as real ones scatter
  let kind = 0, load = 240, count = 0, goal = 0, tested = [[], []], turn = 0.6, state = 'ready', speed = 0;
  const begins = 2.7, log = Math.log10;
  const W = 360, svg = stage.svg(W, 324, 'A turning rod with a weight at its end. Below, a chart of stress against the number of turns until a rod breaks');
  // The rod: held on the left, a weight on the right. A point on its surface goes from the pulled side to the pressed one.
  svg.add('path', { d: 'M14 2H52V66H14Z', class: 'f area' });
  const left = svg.add('path', { class: 'f area bold' }), right = svg.add('path', { class: 'f area bold' }), hang = svg.add('path', { class: 'f' }), weight = svg.add('rect', { rx: 4, class: 'b area bold' }), spot = svg.add('circle', { r: 5, class: 'dot' });
  const word = svg.add('text', { x: 92, y: 13, class: 'middle' }), low = svg.add('text', { x: 92, y: 61, class: 'middle' }, 'pressed');
  svg.set(word, {}, 'pulled');
  const box = [44, 128, 346, 290], X = (n) => box[0] + (log(n) - begins) / (8.9 - begins) * (box[2] - box[0]), Y = (s) => box[3] - s / 320 * (box[3] - box[1]);
  for (const s of [0, 100, 200, 300]) { svg.add('path', { d: `M44 ${Y(s)}H346`, class: s ? 'grid' : 'axis' }); svg.add('text', { x: 38, y: Y(s) + 4, class: 'end' }, s); }
  [3, 4, 5, 6, 7, 8].forEach((p) => { svg.add('path', { d: `M${X(10 ** p)} 128V290`, class: 'grid' }); svg.add('text', { x: X(10 ** p), y: 307, class: 'middle' }, ['1000', '10\u00a0000', '100\u00a0000', '1 mill.', '10 mill.', '100 mill.'][p - 3]); });
  svg.add('text', { x: 14, y: 120 }, 'stress in MPa');
  svg.add('text', { x: 346, y: 322, class: 'end' }, 'turns until it breaks');
  const yields = svg.add('path', { class: 'f dashed' }), yieldText = svg.add('text', { x: 342, class: 'end' }, 'yields');
  const curve = svg.add('path', { class: 'd bold' }), way = svg.add('path', { class: 'b bold' }), dots = svg.group(), head = svg.add('circle', { r: 5, class: 'b dot' });
  const halo = svg.add('circle', { cx: 68, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 68, r: 8, class: 'b grip' });
  function draw() {
    const k = KINDS[kind], broke = state === 'broke', sag = load / 320 * 12;
    svg.set(left, { d: `M52 24H76L79 31L74 37L80 44H52Z` });
    svg.set(right, broke ? { d: 'M84 26L82 33L87 39L83 46L254 68L257 48Z' } : { d: `M52 24C140 24 200 ${26 + sag / 2} 262 ${24 + sag}L262 ${44 + sag}C200 ${46 + sag / 2} 140 44 52 44Z` });
    svg.show(left, broke);
    const wx = 246, wy = broke ? 66 : 43 + sag, size = 10 + load / 14;
    svg.set(hang, { d: `M${wx} ${wy}V${wy + 9}` });
    svg.set(weight, { x: wx - size, y: wy + 9, width: size * 2, height: size });
    const c = Math.cos(turn);
    svg.set(spot, { cx: 92, cy: 34 - 10 * c, class: c > 0 ? 'c dot' : 'a dot' });
    for (const e of [word, low, spot]) svg.show(e, !broke);
    svg.set(word, { class: c > 0.3 ? 'c middle' : 'middle' });
    svg.set(low, { class: c < -0.3 ? 'a middle' : 'middle' });
    svg.set(yields, { d: `M44 ${Y(k.yields)}H346` });
    svg.set(yieldText, { y: Y(k.yields) - 5 });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(load) });
    dots.clear();
    for (const [s, n, held] of tested[kind]) {
      dots.add('circle', { cx: X(n), cy: Y(s), r: 5, class: held ? 'd dot' : 'c dot' });
      if (held) dots.add('path', { d: `M${X(n) + 3} ${Y(s)}h12m-5 -4l5 4l-5 4`, class: 'd' });
    }
    const known = tested[kind].length > (kind ? 0 : 1);
    svg.show(curve, known);
    const from = kind ? 279 : 300, to = kind ? 97 : 200;
    if (known) svg.set(curve, { d: `M${Array.from({ length: 21 }, (_, i) => { const s = from + (to - from) * i / 20; return `${round(X(k.life(s)), 1)} ${round(Y(s), 1)}`; }).join('L')}${kind ? '' : `H${X(LAST)}`}` });
    svg.show(way, state !== 'ready');
    svg.show(head, state === 'runs');
    if (state !== 'ready') { svg.set(way, { d: `M68 ${Y(load)}H${X(Math.max(count, 1500))}` }); svg.set(head, { cx: X(Math.max(count, 1500)), cy: Y(load) }); }
  }
  function end() {
    count = goal;
    const held = goal >= LAST;
    state = held ? 'held' : 'broke';
    tested[kind].push([load, goal, held]);
  }
  const run = stage.motion((s) => {
    turn += s * 9;
    speed += s;
    count = 10 ** (begins + speed * 2.2);
    if (count >= goal) { run.rest(); end(); }
    stage.update();
  }, { go: false, held: false });
  function start() {
    if (state === 'runs') return;
    const k = KINDS[kind], spread = SPREAD[tested[kind].length % SPREAD.length];
    goal = load <= k.limit ? LAST : Math.min(LAST, k.life(load) * 10 ** spread);
    [state, count, speed] = ['runs', 0, 0];
    if (stage.calm) end(); else run.go();
  }
  const still = () => { run.rest(); state = 'ready'; count = 0; };
  stage.drawn(draw);
  const words = (n) => (n >= 1e6 ? `${say(n / 1e6, n < 1e7 ? 1 : 0)} million` : String(Number(n.toPrecision(2))).replace(/(\d)(\d{3})$/, (all, p, q) => (n >= 1e4 ? `${p}\u00a0${q}` : all)));
  stage.numbers(() => `[b:${load} MPa] | ${{ ready: 'not tested yet', runs: `${words(Math.max(count, 500))} turns`, broke: `[c:broke] after ${words(goal)} turns`, held: '[d:whole] after 500 million turns' }[state]}`);
  const put = (v) => { const s = limit(snap(v, 10), 90, 300); if (s !== load) still(); load = s; };
  stage.handle({ at: () => [68, Y(load)], way: 'upright', to: (x, y) => put((box[3] - y) / (box[3] - box[1]) * 320), axes: [{ label: 'Stress in the rod', min: 90, max: 300, step: 10, get: () => load, set: put, say: (v) => `${v} MPa` }] });
  stage.choice({ label: 'The material', options: ['Steel', 'Aluminum'], get: () => kind, set: (i) => { if (i !== kind) { still(); kind = i; } } });
  stage.buttons([['Turn until it breaks', start]]);
  const found = (k, test) => tested[k].some(test), test = (k, s) => () => { still(); kind = k; load = s; start(); if (state === 'runs') { run.rest(); end(); } stage.update(); };
  const show = (k, s) => async (film) => { if (k !== kind) await film.set(1, k); await film.set(0, s); await film.press('Turn until it breaks', 0.3); await film.wait(3); };
  return {
    checks: {
      breaks: () => state !== 'runs' && found(0, ([s, , held]) => !held && s < 250),
      holds: () => state !== 'runs' && found(0, ([, , held]) => held) && found(0, ([, , held]) => !held),
      aluminum: () => state !== 'runs' && found(1, ([s, , held]) => !held && s <= 180),
    },
    solve: { breaks: test(0, 240), holds: test(0, 200), aluminum: test(1, 180) },
    film: { breaks: show(0, 240), holds: show(0, 200), aluminum: show(1, 180) },
  };
});
