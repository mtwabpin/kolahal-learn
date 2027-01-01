// Counting millions in a few kilobytes (HyperLogLog): each visitor's fingerprint picks a drawer and begins with some zeros. A drawer keeps one number,
// the longest start it has seen. From the heights of the drawers comes an estimate of how many different visitors there were.
visual('programming-maybe-count', (stage) => {
  const W = 360, H = 306, TOP = 76, BOTTOM = H - 20, LEFT = 24, WIDE = W - LEFT - 2, TALL = 26, SIZES = [16, 64, 256, 1024], MOST = 20;
  const mix = (x) => { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; };
  const hash = (i, j) => mix(mix(i + 1) ^ Math.imul(j + 1, 0x9e3779b1));
  const drawer = (i, m) => hash(i, 0) % m, rank = (i) => Math.clz32(hash(i, 1)) + 1; // rank: the place of the first 1
  let visitors = 1024, size = 1, visits = 1024, same = false; // same: everybody came again, and nothing else has happened since
  const kept = {};
  /** The drawers after the first [n] visitors. Those for the last number asked for are kept, so that one more is quick. */
  function drawers(n, m = SIZES[size]) {
    let k = kept[m];
    if (!k || k.n > n) k = kept[m] = { n: 0, high: new Uint8Array(m) };
    for (; k.n < n; k.n++) { const d = drawer(k.n, m), r = rank(k.n); if (r > k.high[d]) k.high[d] = r; }
    return k.high;
  }
  function estimate(high) {
    const m = high.length, factor = { 16: 0.673, 64: 0.709 }[m] ?? 0.7213 / (1 + 1.079 / m);
    let sum = 0, empty = 0;
    for (const r of high) { sum += 2 ** -r; if (!r) empty++; }
    const raw = factor * m * m / sum;
    return raw < 2.5 * m && empty ? m * Math.log(m / empty) : raw; // with many empty drawers, their number says more
  }
  const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? '\u00a0' : '');
  const error = () => estimate(drawers(visitors)) / visitors - 1;

  const svg = stage.svg(W, H, 'The fingerprint of the last visitor, and a column for each drawer with the largest number it has seen');
  const Y = (v) => BOTTOM - v / TALL * (BOTTOM - TOP);
  for (const v of [5, 10, 15, 20, 25]) { svg.add('line', { x1: LEFT, x2: W - 2, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: LEFT - 5, y: Y(v) + 4, class: 'end' }, v); }
  const columns = svg.add('path', { class: 'a solid plain', style: 'fill-opacity:.75' });
  svg.add('line', { x1: LEFT, x2: W - 2, y1: BOTTOM, y2: BOTTOM, class: 'axis' });
  const under = svg.add('text', { x: LEFT + WIDE / 2, y: H - 3, class: 'middle' });
  const last = svg.group();
  stage.drawn(() => {
    const m = SIZES[size], high = drawers(visitors), w = WIDE / m, gap = w > 3 ? 1 : 0;
    let d = '';
    high.forEach((r, i) => { if (r) d += `M${round(LEFT + i * w + gap / 2, 2)} ${BOTTOM}V${round(Y(r), 1)}h${round(w - gap, 2)}V${BOTTOM}z`; });
    svg.set(columns, { d });
    svg.set(under, {}, `${m} drawers, one number in each`);
    last.clear();
    const i = visitors - 1, own = drawer(i, m), r = rank(i), bits = hash(i, 1).toString(2).padStart(32, '0'), x = LEFT + (own + 0.5) * w;
    last.add('text', { x: 4, y: 14 }, 'fingerprint of the last visitor');
    const show = Math.max(12, Math.min(18, r + 1));
    for (let k = 0; k < show; k++) {
      const on = k < r;
      last.add('rect', { x: 4 + k * 15, y: 21, width: 14, height: 20, rx: 3, class: on ? 'b area' : 'f', style: on ? null : 'stroke-opacity:.4' });
      last.add('text', { x: 11 + k * 15, y: 36, class: 'middle', style: `stroke:none;${on ? 'fill:var(--text);font-weight:600' : ''}` }, bits[k]);
    }
    last.add('text', { x: W - 4, y: 36, class: 'b strong end' }, `first 1: ${r}`);
    last.add('path', { d: `M${round(x, 1)} 50V${round(Y(Math.max(high[own], r)) - 4, 1)}`, class: 'b dashed' });
    last.add('rect', { x: round(x - Math.max(w, 2.5) / 2, 2), y: Y(r), width: Math.max(w, 2.5), height: BOTTOM - Y(r), class: 'b solid plain' });
  });
  const go = (n) => { visitors = n; visits = n; same = false; };
  stage.numbers(() => `${big(visits)} visits | [a:estimate ${big(Math.round(estimate(drawers(visitors))))}] | off by ${say(error() * 100, 1)}%`);
  stage.slider({ label: 'Different visitors', color: 'b', min: 4, max: MOST, step: 1, get: () => Math.log2(visitors), set: (v) => go(2 ** v), say: () => big(visitors) });
  stage.choice({ label: 'How many drawers', options: SIZES.map((s, i) => (i ? String(s) : `${s} drawers`)), get: () => size, set: (v) => { size = v; } });
  stage.buttons([['One more visitor', () => { visitors++; visits++; same = false; }], ['All come again', () => { visits += visitors; same = true; }]]);
  const set = (e, s, twice) => () => { go(2 ** e); size = s; if (twice) { visits *= 2; same = true; } stage.update(); };
  return {
    checks: { million: () => visitors >= 2 ** MOST, again: () => same && visits >= 2 * visitors, close: () => size === 3 && visitors >= 1e5 },
    solve: { million: set(MOST, 1), again: () => { visits += visitors; same = true; stage.update(); }, close: () => { size = 3; if (visitors < 1e5) go(2 ** MOST); stage.update(); } },
    film: { again: (film) => film.press('All come again', 0.8) },
  };
});
