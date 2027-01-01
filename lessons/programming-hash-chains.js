// Chains in a hash table: a finger pulls a row of keys into sixteen places, and each square says how many looks it takes to find that key.
visual('programming-hash-chains', (stage) => {
  const W = 360, H = 262, N = 16, MOST = 32, TOP = 104, INK = 'stroke:none;fill:var(--text)', SETS = ['d', 'k', 'e', 't'];
  const X = (place) => 22 + place * 21, DOT = (n) => 12 + n * 10.5;
  let count = 2, set = 0;
  /** A number of 32 bits from a text: FNV-1a, and then mixed once more, so that its last bits depend on all others. */
  function hash(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }
  const places = SETS.map((s) => Array.from({ length: MOST }, (_, i) => hash(`${s}${i + 1}`) % N));
  /** With how many keys two share a place for the first time. */
  const first = () => places[set].findIndex((p, i) => places[set].indexOf(p) < i) + 1;
  const chains = () => { const out = Array.from({ length: N }, () => []); for (let i = 0; i < count; i++) out[places[set][i]].push(i); return out; };
  const svg = stage.svg(W, H, 'A row of keys, and a table with sixteen places with the keys that are in each, one under the other');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    for (let i = 0; i < MOST; i++) g.add('circle', { cx: DOT(i + 0.5), cy: 42, r: 4, class: i < count ? 'f' : 'e solid' });
    const x = DOT(count);
    g.add('text', { x: 6, y: 16 }, count ? `${count} in the table` : 'All keys wait here');
    g.add('line', { x1: x, x2: x, y1: 28, y2: 56, class: 'e bold' });
    g.add('circle', { cx: x, cy: 42, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: 42, r: 8, class: 'e grip' });
    chains().forEach((chain, p) => {
      g.add('text', { x: X(p), y: TOP - 20, class: 'middle' }, p);
      g.add('rect', { x: X(p) - 9.5, y: TOP - 12, width: 19, height: 19, rx: 4, class: chain.length ? 'f' : 'f dashed' });
      chain.forEach((key, k) => {
        const y = TOP - 12 + k * 24;
        if (k) g.add('line', { x1: X(p), x2: X(p), y1: y - 5, y2: y, class: 'b bold' });
        g.add('rect', { x: X(p) - 9.5, y, width: 19, height: 19, rx: 4, class: `${k ? 'b' : 'a'} area ${key === count - 1 ? 'heavy' : ''}` });
        g.add('text', { x: X(p), y: y + 14, class: 'middle', style: INK }, k + 1);
      });
    });
  });
  const take = (n) => { count = limit(Math.round(n), 0, MOST); };
  stage.handle({
    at: () => [DOT(count), 42], way: 'sideways', to: (x) => take((x - 12) / 10.5),
    axes: [{ label: 'Keys in the table', min: 0, max: MOST, step: 1, get: () => count, set: take }],
  });
  stage.numbers(() => {
    const all = chains(), looks = all.reduce((sum, c) => sum + c.length * (c.length + 1) / 2, 0);
    return `${all.filter((c) => !c.length).length} places empty | longest chain: ${Math.max(...all.map((c) => c.length))} | ${count ? `looks: ${is(looks / count, 1).replace('= ', '')} on average` : 'no keys yet'}`;
  });
  stage.buttons([['Other keys', () => { set = (set + 1) % SETS.length; }]]);
  const go = (n) => () => { count = n(); stage.update(); };
  return {
    checks: { meet: () => !stage.held && count === first(), even: () => !stage.held && count === N, all: () => !stage.held && count === MOST },
    solve: { meet: go(first), even: go(() => N), all: go(() => MOST) },
  };
});
