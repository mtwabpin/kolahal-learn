// Keys with the same distance from each to the next, in a ring of places. A finger pulls the second key round the ring, and all others follow.
visual('programming-hash-same-place', (stage) => {
  const W = 360, H = 314, KEYS = 16, C = [180, 157], R = 84, INK = 'stroke:none;fill:var(--text)';
  let step = 3, rule = 0; // rule: 0 is the remainder by 16, 1 by 17, 2 mixes the key first
  const places = (r = rule) => (r === 1 ? 17 : 16);
  /** The place of a key. To mix it, it is multiplied by 2654435769 (2^32 divided by the golden ratio), and the top 4 of 32 bits count. */
  const place = (key) => (rule === 2 ? Math.imul(key, 2654435769) >>> 28 : key % places());
  const all = () => Array.from({ length: KEYS }, (_, k) => place(k * step));
  const heaps = () => { const out = Array(places()).fill(0); for (const p of all()) out[p]++; return out; };
  const at = (p, r) => { const a = p / places() * TAU - TAU / 4; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; };
  const svg = stage.svg(W, H, 'A ring of places with sixteen keys, lines from each key to the next, and the second key to pull');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const list = all(), used = heaps();
    g.add('circle', { cx: C[0], cy: C[1], r: R, class: 'grid' });
    g.add('path', { d: list.map((p, k) => `${k ? 'L' : 'M'}${at(p, 48).map((v) => v.toFixed(1)).join(' ')}`).join(''), class: 'f' });
    used.forEach((n, p) => {
      const [x, y] = at(p, R), [tx, ty] = at(p, 62);
      g.add('circle', { cx: x, cy: y, r: 7, class: n ? 'a area' : 'f' });
      g.add('text', { x: tx, y: ty + 4.5, class: 'middle' }, p);
      for (let k = 0; k < n; k++) { const [cx, cy] = at(p, R + 19 + k * 7.1); g.add('circle', { cx, cy, r: 3.2, class: `${k ? 'c' : 'a'} solid plain` }); }
    });
    const [x, y] = at(place(step), R);
    g.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    g.add('text', { x: 4, y: 15 }, 'keys');
    g.add('text', { x: 4, y: 33, style: INK }, `0, ${step}, ${2 * step},`);
    g.add('text', { x: 4, y: 51, style: INK }, `${3 * step} … ${15 * step}`);
  });
  const set = (v) => { step = limit(Math.round(v), 1, 15); };
  stage.handle({
    at: () => at(place(step), R),
    to: (x, y) => {
      const a = (Math.atan2(y - C[1], x - C[0]) + TAU / 4 + TAU) % TAU, p = Math.round(a / TAU * places()) % places();
      if (rule !== 2) { if (p) set(p); return; }
      // Mixed, the second key may stand anywhere: the step whose key is nearest to the finger.
      const far = (k) => { const d = Math.abs(place(k) - p); return Math.min(d, 16 - d); };
      step = Array.from({ length: 15 }, (_, k) => k + 1).reduce((best, k) => (far(k) < far(best) ? k : best), step);
    },
    axes: [{ label: 'From each key to the next', min: 1, max: 15, step: 1, get: () => step, set }],
  });
  stage.numbers(() => { const h = heaps(); return `Step ${step} | ${h.filter(Boolean).length} of ${places()} places used | most in one: ${Math.max(...h)}`; });
  stage.choice({ label: 'Places in the table', options: ['16', '17', '16 mixed'], get: () => rule, set: (v) => { rule = v; } });
  const go = (s, r) => () => { [step, rule] = [s, r]; stage.update(); };
  return {
    checks: { two: () => !stage.held && rule === 0 && step === 8, prime: () => !stage.held && rule === 1 && step === 8, mix: () => !stage.held && rule === 2 && step === 8 },
    solve: { two: go(8, 0), prime: go(8, 1), mix: go(8, 2) },
  };
});
