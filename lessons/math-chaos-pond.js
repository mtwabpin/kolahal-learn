// Insects in a pond, from year to year: next = r · x · (1 − x). The finger changes the growth r, and for each r the numbers that come back in the long run are drawn. Pulled from left to right, they make the fig tree of chaos.
visual('math-chaos-pond', (stage) => {
  const W = 360, H = 322, L = 42, R = 350, LOW = 2.8, HIGH = 4, STEP = 0.005, YEARS = 30, FIRST = 0.16; // from 0.16 the beat of 3 is there after two years, so the upper picture shows it too
  let r = 2.9, seen = [2.8, 2.9]; // seen: from where to where r has been
  const next = (x, k = r) => k * x * (1 - x);
  /** What comes back in the long run: some of the numbers after 3000 years. */
  const late = (k, count = 150) => { let x = FIRST; for (let i = 0; i < 3000; i++) x = next(x, k); const list = []; for (let i = 0; i < count; i++) { list.push(x); x = next(x, k); } return list; };
  const known = new Map();
  /** After how many years the numbers come again, up to 16. 0: no such pattern in 400 years. */
  function period(k = r) {
    if (known.has(k)) return known.get(k);
    let x = FIRST, found = 0;
    for (let i = 0; i < 20000; i++) x = next(x, k);
    const v = Array.from({ length: 400 }, () => { const y = x; x = next(x, k); return y; }), near = k === 3 ? 0.02 : 1e-3; // at exactly 3 it takes very long to settle
    for (let p = 1; p <= 16 && !found; p++) if (v.every((y, i) => i + p >= 400 || Math.abs(y - v[i + p]) < near)) found = p;
    known.set(k, found);
    return found;
  }

  const svg = stage.svg(W, H, 'How many insects there are in 30 years, and below the numbers that come back in the long run for each growth');
  const X1 = (n) => L + n / YEARS * (R - L), Y1 = (x) => 92 - x * 78, X2 = (k) => L + (k - LOW) / (HIGH - LOW) * (R - L), Y2 = (x) => 284 - x * 150;
  for (const [Y, low] of [[Y1, 92], [Y2, 284]]) {
    svg.add('path', { d: `M${L} ${Y(1)}V${low}H${R}`, class: 'axis' });
    for (const x of [0.5, 1]) { svg.add('path', { d: `M${L} ${Y(x)}H${R}`, class: 'grid' }); svg.add('text', { x: L - 6, y: Y(x) + 5, class: 'end' }, x * 100); }
  }
  svg.add('text', { x: L - 6, y: 97, class: 'end' }, '0');
  svg.add('text', { x: R, y: 111, class: 'end' }, '30 years');
  for (const k of [2.8, 3.2, 3.6, 4]) svg.add('text', { x: X2(k), y: 317, class: k === 4 ? 'end' : 'middle' }, k === 2.8 ? 'r = 2.8' : say(k));
  const line = svg.add('path', { class: 'f', style: 'stroke-linejoin:round' }), dots = svg.add('path', { class: 'e', style: 'stroke-width:6;stroke-linecap:round' });
  const tree = svg.group({ class: 'a', style: 'stroke-width:1.5;stroke-linecap:round' }), columns = new Map();
  const stem = svg.add('path', { class: 'b' }), now = svg.add('path', { class: 'e', style: 'stroke-width:4;stroke-linecap:round' });
  const halo = svg.add('circle', { cy: 284, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: 284, r: 8, class: 'b grip' });
  const grid = (k) => round(k, 3);
  stage.drawn(() => {
    let x = FIRST, d = '', e = '';
    for (let n = 0; n <= YEARS; n++) { const p = `${X1(n).toFixed(1)} ${Y1(x).toFixed(1)}`; d += `${n ? 'L' : 'M'}${p}`; e += `M${p}h.01`; x = next(x); }
    svg.set(line, { d });
    svg.set(dots, { d: e });
    for (let k = seen[0]; k <= seen[1] + 1e-9; k = grid(k + STEP)) if (!columns.has(k)) { // a column of the tree, once r has been there
      const ys = new Set(late(k).map((v) => Y2(v).toFixed(1)));
      columns.set(k, tree.add('path', { d: [...ys].map((y) => `M${X2(k).toFixed(1)} ${y}h.01`).join(''), class: 'a', style: 'stroke-width:1.5;stroke-linecap:round' }));
    }
    svg.set(stem, { d: `M${X2(r)} ${Y2(1)}V284` });
    svg.set(now, { d: [...new Set(late(r, 60).map((v) => Y2(v).toFixed(1)))].map((y) => `M${X2(r).toFixed(1)} ${y}h.01`).join('') });
    for (const c of [halo, grip]) svg.set(c, { cx: X2(r) });
  });
  const words = () => { const p = period(); return p === 1 ? 'settles at one number' : p ? `goes round ${p} numbers` : 'no pattern seen'; };
  stage.numbers(() => `[b:growth r = ${say(r, 3)}] | [e:${words()}]`);
  const set = (v) => { r = grid(limit(Math.round(v / STEP) * STEP, LOW, HIGH)); seen = [Math.min(seen[0], r), Math.max(seen[1], r)]; };
  // The window of 3 is only 3 units wide, so a finger that comes near to it is led into it.
  stage.handle({ at: () => [X2(r), 284], to: (x) => { const v = LOW + (x - L) / (R - L) * (HIGH - LOW); set(v > 3.818 && v < 3.85 ? 3.835 : v); }, way: 'sideways', axes: [{ label: 'Growth r', min: LOW, max: HIGH, step: STEP, get: () => r, set, say: (v) => `${say(v, 3)}, ${words()}` }] });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { two: () => period() === 2 && !stage.held, never: () => period() === 0 && !stage.held, three: () => period() === 3 && !stage.held },
    solve: { two: go(3.2), never: go(3.7), three: go(3.835) },
  };
});
