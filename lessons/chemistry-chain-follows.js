// Polymers: a chain grows behind the finger and takes up small molecules, one after another. Back along the chain, they are let go.
visual('chemistry-chain-follows', (stage) => {
  const KINDS = [
    { name: 'Ethene', unit: 'ethene', link: '… – CH₂ – CH₂ – CH₂ – CH₂ – …', water: false },
    { name: 'Amino acids', unit: 'amino acid', link: '… – CO – NH – … – CO – NH – …', water: true },
    { name: 'Glucose', unit: 'glucose', link: '… – glucose – O – glucose – O – …', water: true },
  ];
  // The amino acids of the chain, in an order that repeats after 11: a real protein's order doesn't.
  const ORDER = ['a', 'c', 'b', 'a', 'd', 'e', 'c', 'c', 'd', 'b', 'e'];
  const STEP = 17, MOST = 60, LEFT = 16, RIGHT = 344, TOP = 46, BOTTOM = 256;
  let kind = 0, chain = [];
  const begin = () => { chain = [[40, 60], [40 + STEP, 60]]; };
  begin();
  // The small molecules lie about: a grid, each a little off its place.
  const FREE = Array.from({ length: MOST - 2 }, (_, i) => [28 + (i % 10) * 34 + Math.sin(i * 7.3) * 7, TOP + 10 + Math.floor(i / 10) * 38 + Math.cos(i * 4.1) * 8]);
  const last = () => chain.at(-1), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  function follow(x, y) {
    const finger = [limit(x, LEFT, RIGHT), limit(y, TOP, BOTTOM)];
    // Back along the chain: nearer to the one before than to the last.
    while (chain.length > 2 && far(finger, chain.at(-2)) < far(finger, last())) chain.pop();
    while (chain.length < MOST && far(finger, last()) >= STEP) { const d = far(finger, last()); chain.push([0, 1].map((k) => last()[k] + (finger[k] - last()[k]) * STEP / d)); }
  }
  /** Without a finger: to the side as far as there is room, then down and back. */
  function grow(count) {
    while (chain.length > Math.max(count, 2)) chain.pop();
    while (chain.length < count) {
      const [a, b] = [chain.at(-2), last()], upright = Math.abs(b[0] - a[0]) < 1, before = chain.at(-3) ?? a, down = b[1] + STEP * 2 < BOTTOM ? 1 : -1;
      const side = upright ? (b[0] > 180 ? -1 : 1) : Math.sign(b[0] - a[0]), turn = upright ? Math.abs(before[0] - a[0]) >= 1 : b[0] + side * STEP > RIGHT - 8 || b[0] + side * STEP < LEFT + 8;
      chain.push(turn ? [b[0], b[1] + down * STEP] : [b[0] + side * STEP, b[1]]);
    }
  }
  /** What a chain of CH₂ this long is at 20 °C: butane is a gas, hexadecane a liquid, octadecane solid. */
  const state = () => (chain.length <= 2 ? 'a gas' : chain.length <= 8 ? 'a liquid' : 'solid, like wax');

  const svg = stage.svg(360, 270, 'Many small molecules, and a chain of them that ends where the finger is');
  const link = svg.add('text', { x: 180, y: 18, class: 'middle', style: 'fill:var(--text)' }), shapes = svg.group();
  function draw() {
    const { water } = KINDS[kind];
    svg.set(link, {}, KINDS[kind].link);
    shapes.clear();
    // Each new one of the chain was the nearest that was still free.
    const left = FREE.map((p, i) => [p, i]);
    for (const c of chain.slice(2)) left.splice(left.reduce((best, [p], i) => (far(p, c) < far(left[best][0], c) ? i : best), 0), 1);
    const look = (i) => (kind === 1 ? ORDER[i % ORDER.length] : kind ? 'd' : 'b');
    for (const [[x, y], i] of left) shapes.add('circle', { cx: x, cy: y, r: 5.5, class: `${look(i)} area`, opacity: 0.7 });
    shapes.add('path', { d: `M${chain.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`, class: 'axis', style: 'stroke:var(--text);stroke-width:3;stroke-opacity:1' });
    chain.forEach(([x, y], i) => {
      if (water && i) {
        // The water that this link set free, beside it.
        const [a, b] = chain[i - 1], l = far([a, b], [x, y]);
        shapes.add('circle', { cx: (a + x) / 2 + (y - b) / l * 12, cy: (b + y) / 2 - (x - a) / l * 12, r: 2.8, class: 'a solid plain' });
      }
      shapes.add('circle', { cx: x, cy: y, r: 7.5, class: `${look(i)} dot` });
    });
    const [x, y] = last();
    shapes.add('circle', { cx: x, cy: y, r: 15, class: 'halo' });
  }
  stage.drawn(draw);
  stage.handle({ at: last, to: follow, axes: [{ label: 'Molecules in the chain', min: 2, max: MOST, step: 1, get: () => chain.length, set: grow }] });
  stage.numbers(() => `**${chain.length} in the chain** | ${KINDS[kind].water ? `[a:${chain.length - 1} water set free]` : `${2 * chain.length} carbons: ${state()}`}`);
  stage.choice({ label: 'What the chain is made of', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; begin(); } });
  const go = (k, count) => () => { if (k !== kind) { kind = k; begin(); } grow(count); stage.update(); };
  return {
    checks: { solid: () => kind === 0 && chain.length >= 9, protein: () => kind === 1 && chain.length === 13, starch: () => kind === 2 && chain.length >= 40 },
    solve: { solid: go(0, 16), protein: go(1, 13), starch: go(2, 48) },
  };
});
