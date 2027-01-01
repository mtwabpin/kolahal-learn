// Twenty-five people answer a question with yes or no, and the majority decides. A net around the one in the middle: who is inside copies. Both chances are calculated exactly.
visual('math-voting-many-heads', (stage) => {
  const W = 360, H = 262, CX = 130, CY = 131, GAP = 22.4, N = 25, NEED = 13, FAR = 126, LOW = 42, HIGH = 226;
  const out = (i) => (i ? GAP * Math.sqrt(i + 1.2) : 0); // how far person i stands from the middle: the smallest net leaves all others outside
  const SPOT = Array.from({ length: N }, (_, i) => [CX + out(i) * Math.cos(i * 2.39996 + 0.5), CY + out(i) * Math.sin(i * 2.39996 + 0.5)]);
  let p = 0.6, net = 24, turn = 3; // how often one person is right, the radius of the net, which question
  const inside = () => SPOT.filter((_, i) => out(i) <= net - 9 || i === 0).length;
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
  /** The chance that at least m of n people are right, each by themselves. */
  const least = (n, m) => { let s = 0; for (let k = Math.max(0, m); k <= n; k++) s += choose(n, k) * p ** k * (1 - p) ** (n - k); return s; };
  /** The one in the middle counts for all k in the net, rightly or wrongly. The others add their own votes. */
  const crowd = (k = inside()) => p * least(N - k, NEED - k) + (1 - p) * least(N - k, NEED);
  const luck = (i) => { const s = Math.sin(i * 127.1 + turn * 311.7) * 43758.5453; return s - Math.floor(s); };
  const answers = () => { const k = inside(); return SPOT.map((_, i) => luck(i < k ? 0 : i) < p); };
  const pc = (v) => `${v > 0.99 ? Math.floor(v * 100 + 1e-9) : Math.round(v * 100)}%`;

  const svg = stage.svg(W, H, 'A crowd of 25 people with a net around the one in the middle, and two bars: how often one person is right, and how often the majority is');
  const web = svg.add('circle', { cx: CX, cy: CY, class: 'e area' }), lines = svg.add('path', { class: 'e', style: 'stroke-opacity:.6' }), people = svg.group();
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const bars = [[290, 'a', 'one'], [335, 'd', 'all 25']].map(([x, c, name]) => {
    svg.add('rect', { x: x - 15, y: LOW, width: 30, height: HIGH - LOW, rx: 5, class: 'f area plain', style: 'fill-opacity:.15' });
    svg.add('text', { x, y: HIGH + 18, class: 'middle' }, name);
    return { bar: svg.add('rect', { x: x - 15, width: 30, rx: 5, class: `${c} solid plain` }), text: svg.add('text', { x, class: `middle strong ${c}` }) };
  });
  svg.add('text', { x: 311, y: 14, class: 'middle' }, 'how often right');
  stage.drawn(() => {
    const k = inside(), said = answers();
    svg.set(web, { r: net, style: 'fill-opacity:.15' });
    svg.set(lines, { d: SPOT.slice(1, k).map(([x, y]) => `M${CX} ${CY}L${round(x, 1)} ${round(y, 1)}`).join('') });
    people.clear();
    SPOT.forEach(([x, y], i) => {
      people.add('circle', { cx: x, cy: y, r: i ? 8.5 : 10.5, class: said[i] ? 'd solid' : 'c', style: said[i] ? 'stroke:var(--card)' : 'fill:var(--card)' });
      people.add('path', { d: said[i] ? `M${x - 4} ${y}l3 3.4l5 -6.5` : `M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`, class: said[i] ? '' : 'c', style: `fill:none;stroke-width:2.2;${said[i] ? 'stroke:var(--card)' : ''}` });
    });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + net, cy: CY });
    [p, crowd()].forEach((v, i) => { const y = HIGH - v * (HIGH - LOW); svg.set(bars[i].bar, { y, height: HIGH - y }); svg.set(bars[i].text, { y: y - 6 }, pc(v)); });
  });
  stage.numbers(() => { const right = answers().filter(Boolean).length, k = inside(); return `this time ${right} of 25 right: **the crowd is ${right >= NEED ? 'right' : 'wrong'}** | ${k > 1 ? `${k - 1} copy the one in the middle` : 'nobody copies'}`; });
  stage.handle({ at: () => [CX + net, CY], to: (x) => { net = limit(x - CX, 24, FAR); }, way: 'sideways', axes: [{ label: 'The edge of the net', min: 24, max: FAR, step: 2, get: () => net, set: (v) => { net = v; }, say: () => `${inside() - 1} copy` }] });
  stage.slider({ label: 'One person alone is right', color: 'a', min: 30, max: 90, get: () => Math.round(p * 100), set: (v) => { p = v / 100; }, say: (v) => `${v}%` });
  stage.buttons([['Another question', () => { turn++; }]]);
  const put = (q, r) => { p = q; net = r; stage.update(); };
  return {
    checks: {
      sure: () => !stage.held && inside() === 1 && crowd() >= 0.99, copy: () => !stage.held && p >= 0.55 && inside() > 1 && pc(crowd()) === pc(p), worse: () => !stage.held && inside() === 1 && p < 0.495,
    },
    solve: { sure: () => put(0.74, 24), copy: () => put(0.74, 100), worse: () => put(0.4, 24) },
  };
});
