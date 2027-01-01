// Two genes at once: a square whose sides are divided as the four kinds of gametes are, so an area is a chance. A finger pulls one gene
// along its chromosome: the closer the two are, the fewer are swapped apart, and the square changes from 9:3:3:1 to 3:1.
visual('biology-control-square', (stage) => {
  const W = 360, H = 328, LEFT = 44, TOP = 100, SIDE = 218, GENE = 92, TOUCH = 20, WIDE = 190;
  const KINDS = ['RY', 'Ry', 'rY', 'ry'], NAMES = ['round, yellow', 'round, green', 'wrinkled, yellow', 'wrinkled, green'];
  let linked = 0, swapped = 0.35, ring = [0.13, 0.13]; // the share of swapped gametes when both genes are on one chromosome; the ring, as a part of the side

  // ---- The chances ----

  const r = () => (linked ? swapped : 0.5), share = () => [(1 - r()) / 2, r() / 2, r() / 2, (1 - r()) / 2];
  /** 0 to 3: which of NAMES comes from gametes i and j. R and Y show with one copy. */
  const looks = (i, j) => { const has = (c) => KINDS[i].includes(c) || KINDS[j].includes(c); return (has('R') ? 0 : 2) + (has('Y') ? 0 : 1); };
  function totals() { const s = share(), out = [0, 0, 0, 0]; s.forEach((a, i) => s.forEach((b, j) => { out[looks(i, j)] += a * b; })); return out; }
  const edges = () => share().reduce((list, s) => [...list, list.at(-1) + s], [0]);
  const where = (v) => { const e = edges(); for (let i = 3; i > 0; i--) if (v >= e[i] && e[i] < 1) return i; return 0; };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Two genes on chromosomes, and a square with the offspring of two parents that both have RrYy');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const bars = svg.group(), square = svg.group(), side = svg.group(), legend = svg.group();
  const halo = svg.add('circle', { r: 15, class: 'e bold' }), dot = svg.add('circle', { r: 4, class: 'e dot' });
  const color = (k) => (k % 2 ? 'd' : 'b');
  /** A pea of one of the four kinds: smooth or with dents. */
  function pea(into, k, x, y, size) {
    let d = '';
    for (let n = 0; n <= 24; n++) { const a = n / 24 * TAU, q = size * (k > 1 ? 0.86 + 0.17 * Math.cos(a * 6) : 1); d += `${n ? 'L' : 'M'}${round(x + Math.cos(a) * q, 1)} ${round(y + Math.sin(a) * q, 1)}`; }
    into.add('path', { d: `${d}Z`, class: `${color(k)} solid`, style: 'stroke:var(--card);stroke-width:1.2' });
  }
  function bar(x, y, wide, ...genes) {
    bars.add('rect', { x, y: y - 8, width: wide, height: 16, rx: 8, class: 'f', style: mix(30) });
    for (const [at, letter] of genes) {
      const big = letter !== letter.toLowerCase(), c = 'e';
      bars.add('rect', { x: at - 9, y: y - 11, width: 18, height: 22, rx: 4, class: c, style: `${mix(big ? 75 : 18)};stroke-width:1.5` });
      bars.add('text', { x: at, y: y + 5, class: 'middle', style: `stroke:none;font-weight:600;fill:var(${big ? '--card' : '--text'})` }, letter);
    }
  }
  const gene = () => GENE + TOUCH + swapped / 0.5 * WIDE;
  stage.drawn(() => {
    bars.clear();
    [22, 50].forEach((y, k) => {
      const [a, b] = k ? ['r', 'y'] : ['R', 'Y'];
      if (linked) bar(60, y, 268, [GENE, a], [gene(), b]);
      else { bar(60, y, 110, [GENE, a]); bar(210, y, 90, [262, b]); }
    });
    if (linked) { bars.add('circle', { cx: gene(), cy: 22, r: 17, class: 'e halo' }); }
    square.clear();
    side.clear();
    const e = edges(), s = share();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const [x, y, w, h] = [LEFT + e[i] * SIDE, TOP + e[j] * SIDE, s[i] * SIDE, s[j] * SIDE], k = looks(i, j);
      if (w < 0.3 || h < 0.3) continue;
      square.add('rect', { x, y, width: w, height: h, class: color(k), style: `${mix(k > 1 ? 44 : 18)};stroke:var(--card);stroke-width:${Math.min(w, h) < 8 ? 0.6 : 1.5}` });
      if (Math.min(w, h) > 19) pea(square, k, x + w / 2, y + h / 2, Math.min(12, Math.min(w, h) * 0.34));
    }
    KINDS.forEach((name, i) => {
      if (s[i] * SIDE < 21) return;
      const m = (e[i] + e[i + 1]) / 2 * SIDE;
      side.add('text', { x: LEFT + m, y: TOP - 7, class: 'middle', style: 'fill:var(--text)' }, name);
      side.add('text', { x: LEFT - 7, y: TOP + m + 5, class: 'end', style: 'fill:var(--text)' }, name);
    });
    legend.clear();
    totals().forEach((v, k) => {
      const y = TOP + 26 + k * 52;
      pea(legend, k, 282, y, 11);
      legend.add('text', { x: 300, y: y + 5, class: 'strong' }, linked ? `${say(v * 100, 0)}%` : `${Math.round(v * 16)}/16`);
    });
    for (const c of [halo, dot]) svg.set(c, { cx: LEFT + ring[0] * SIDE, cy: TOP + ring[1] * SIDE });
  });
  stage.numbers(() => {
    const [i, j] = ring.map(where), k = looks(i, j);
    return `${linked ? `swapped: **${say(swapped * 100, 0)}%** | ` : ''}under the ring: ${KINDS[i]} and ${KINDS[j]}, **${NAMES[k]}**`;
  });
  const put = (k, v) => { ring[k] = limit(v, 0.01, 0.99); };
  stage.handle({
    at: () => ring.map((v, k) => (k ? TOP : LEFT) + v * SIDE), to: (x, y) => { put(0, (x - LEFT) / SIDE); put(1, (y - TOP) / SIDE); },
    axes: ['across', 'down'].map((way, k) => ({ label: `The ring on the square, ${way}`, min: 0, max: 100, step: 5, get: () => ring[k] * 100, set: (v) => put(k, v / 100) })),
  });
  const swap = (v) => { swapped = limit(snap(v, 0.01), 0, 0.5); };
  const pull = stage.handle({ at: () => [gene(), 22], way: 'sideways', to: (x) => swap((x - GENE - TOUCH) / WIDE * 0.5), axes: [{ label: 'How many gametes are swapped, in percent', min: 0, max: 50, step: 1, get: () => swapped * 100, set: (v) => swap(v / 100), say: (v) => `${say(v, 0)}%` }] });
  stage.again.push(() => pull.show(Boolean(linked)));
  stage.choice({ label: 'Where the two genes are', options: ['Two chromosomes', 'One chromosome'], get: () => linked, set: (i) => { linked = i; } });
  pull.show(false);
  const go = (on, v, ...to) => () => { linked = on; swapped = v; if (to.length) ring = to; stage.update(); };
  return {
    checks: { corner: () => !linked && ring.every((v) => where(v) === 3), close: () => Boolean(linked) && swapped === 0, twenty: () => Boolean(linked) && Math.abs(swapped - 0.2) < 0.001 },
    solve: { corner: go(0, 0.35, 0.87, 0.87), close: go(1, 0), twenty: go(1, 0.2) },
  };
});
