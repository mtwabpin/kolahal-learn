// Which hidden genes does a plant carry? It is crossed with a plant that shows all it passes on (rryy). A finger opens the pod, pea by pea. Each is a real draw,
// and with each the kinds of plants that could not have made it are struck out.
visual('biology-inherit-test-cross', (stage) => {
  // What each plant carries, as [hides r, hides y]: all four look round and yellow.
  const PLANTS = [[1, 0], [0, 0], [1, 1], [0, 1]], KINDS = [[0, 0], [1, 0], [0, 1], [1, 1]], MOST = 10;
  const name = ([r, y]) => `R${r ? 'r' : 'R'}Y${y ? 'y' : 'Y'}`;
  let plant = 0, sown = 4;
  const open = [0, 0, 0, 0];

  // ---- The draw ----

  /** The peas in the pod of a plant: [wrinkled, green] for each. A seed of chance for each plant and sowing, so the same pod stays the same. */
  function pod(i) {
    let s = (sown * 7919 + i * 104729 + 12345) >>> 0;
    const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: MOST }, () => PLANTS[i].map((hides) => (next() < 0.5 && hides ? 1 : 0)));
  }
  const peas = () => pod(plant).slice(0, open[plant]);
  /** Whether a plant of this kind could have made these peas, and by what chance it would hide what it hides: 1 in 2 for each pea and each gene that never showed. */
  const can = (kind, list) => list.every((p) => p.every((v, g) => !v || kind[g]));
  const luck = (kind, list) => 2 ** kind.reduce((n, hides, g) => n + (hides && !list.some((p) => p[g]) ? list.length : 0), 0);
  const left = (list) => KINDS.filter((k) => can(k, list));

  // ---- The picture ----

  const W = 360, H = 294, L = 20, STEP = 32, POD = 102, CARD = 84;
  const svg = stage.svg(W, H, 'Two parent plants, a pod with their peas that a finger opens, and the four kinds of plants it could be');
  const wrinkles = (x, y, r) => { let d = ''; for (let n = 0; n <= 24; n++) { const a = n / 24 * TAU, q = r * (0.86 + 0.16 * Math.cos(a * 6)); d += `${n ? 'L' : 'M'}${round(x + Math.cos(a) * q, 1)} ${round(y + Math.sin(a) * q, 1)}`; } return `${d}Z`; };
  function pea(into, x, y, r, [wrinkled, green]) {
    const look = { class: `${green ? 'd' : 'b'} solid`, style: 'stroke:var(--card);stroke-width:1.5' };
    if (wrinkled) into.add('path', { d: wrinkles(x, y, r), ...look });
    else into.add('circle', { cx: x, cy: y, r: r * 0.95, ...look });
  }
  svg.add('text', { x: 64, y: 22, class: 'strong end' }, 'R? Y?');
  pea(svg, 86, 17, 14, [0, 0]);
  svg.add('text', { x: 130, y: 22, class: 'strong middle' }, '×');
  pea(svg, 174, 17, 14, [1, 1]);
  svg.add('text', { x: 196, y: 22, class: 'strong' }, 'rryy');
  svg.add('text', { x: 240, y: 22 }, 'shows all it gives');
  const hull = `M${L - 12} ${POD - 26}Q${L - 2} ${POD - 28} ${L + 8} ${POD - 27}H${L + STEP * MOST - 8}Q${L + STEP * MOST + 8} ${POD - 26} ${L + STEP * MOST + 14} ${POD}Q${L + STEP * MOST + 8} ${POD + 26} ${L + STEP * MOST - 8} ${POD + 27}H${L + 8}Q${L - 14} ${POD + 26} ${L - 12} ${POD - 26}Z`;
  svg.add('path', { d: hull, class: 'd bold', style: 'fill:color-mix(in srgb, var(--c) 12%, var(--card))' });
  const inside = svg.group(), clip = svg.add('clipPath', { id: 'inherit-pod' }), shut = svg.add('rect', { y: POD - 40, height: 80 });
  clip.append(shut);
  const lid = svg.group({ 'clip-path': 'url(#inherit-pod)' });
  lid.add('path', { d: hull, class: 'd bold', style: 'fill:color-mix(in srgb, var(--c) 52%, var(--card))' });
  for (let n = 0; n < MOST; n++) lid.add('path', { d: `M${L + STEP * (n + 0.5) - 9} ${POD - 8}q9 -8 18 0`, class: 'd', style: 'stroke-opacity:.8' });
  const seam = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cy: POD + 40, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: POD + 40, r: 8, class: 'e grip' });
  const cards = KINDS.map((kind, i) => {
    const g = svg.group({ transform: `translate(${4 + i * (CARD + 5)} 176)` });
    const box = g.add('rect', { x: 0, y: 0, width: CARD, height: 112, rx: 12, class: 'f' });
    g.add('text', { x: CARD / 2, y: 23, class: 'strong middle' }, name(kind));
    const kinds = [0, 1].flatMap((w) => [0, 1].map((c) => [w, c])).filter(([w, c]) => w <= kind[0] && c <= kind[1]);
    kinds.forEach((p, n) => pea(g, CARD / 2 + (n - (kinds.length - 1) / 2) * 19, 44, 8, p));
    const [one, two] = [76, 94].map((y) => g.add('text', { x: CARD / 2, y, class: 'middle', style: 'fill:var(--text)' }));
    const cross = g.add('path', { d: `M10 10L${CARD - 10} 102M${CARD - 10} 10L10 102`, class: 'c bold' });
    return { kind, g, box, one, two, cross };
  });

  /** 1024 as it is, 16 384 as 16 000, and 4 to the power of 10 as a million. */
  const rare = (n) => (n < 1e4 ? n : n < 1e6 ? `${Math.round(n / 1000)}\u00a0000` : 'a million');
  const edge = () => L + STEP * open[plant];
  function draw() {
    inside.clear();
    const list = peas(), sure = left(list).length === 1;
    pod(plant).forEach((p, n) => { if (n < open[plant]) pea(inside, L + STEP * (n + 0.5), POD, 13, p); });
    svg.set(shut, { x: edge(), width: W - edge() + 10 });
    svg.set(seam, { d: `M${edge()} ${POD - 29}V${POD + 26}` });
    for (const c of [halo, grip]) svg.set(c, { cx: edge() });
    for (const c of cards) {
      const ok = can(c.kind, list), n = luck(c.kind, list);
      svg.show(c.cross, !ok);
      svg.set(c.g.root, { opacity: ok ? 1 : 0.5 });
      svg.set(c.box, { class: ok && sure ? 'd bold' : 'f', style: ok && sure ? 'fill:color-mix(in srgb, var(--c) 18%, var(--card))' : 'fill:var(--tile)' });
      svg.set(c.one, {}, !ok ? 'impossible' : sure ? 'this one' : n > 1 ? 'only by luck' : list.length ? 'fits' : 'possible');
      svg.set(c.two, {}, ok && n > 1 && !sure ? `1 in ${rare(n)}` : '');
      svg.show(c.one, ok);
      svg.show(c.two, ok);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => { const list = peas(), k = left(list).length; return `Plant **${plant + 1}** | peas: **${list.length}** | ${k === 1 ? `it must be **${name(left(list)[0])}**` : `**${k}** kinds are possible`}`; });
  const put = (v) => { open[plant] = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => [edge(), POD + 40], way: 'sideways', to: (x) => put((x - L) / STEP), axes: [{ label: 'How far the pod is open, in peas', min: 0, max: MOST, step: 1, get: () => open[plant], set: put, say: (v) => `${v} peas` }] });
  stage.choice({ label: 'Which plant', options: PLANTS.map((_, i) => String(i + 1)), get: () => plant, set: (i) => { plant = i; } });
  stage.buttons([['Cross them again', () => { sown++; open.fill(0); }]]);
  const found = (k) => { const list = peas(), l = left(list); return !stage.held && l.length === 1 && name(l[0]) === name(k); };
  const plain = () => !stage.held && open[plant] === MOST && peas().every(([w, g]) => !w && !g);
  const go = (i) => () => { plant = i; open[i] = MOST; stage.update(); };
  return {
    checks: { one: () => !stage.held && plant === 0 && peas().some((p) => p[0]), both: () => found([1, 1]), none: plain },
    solve: { one: go(0), both: go(2), none: go(1) },
  };
});
