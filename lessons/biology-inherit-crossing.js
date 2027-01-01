// Genes on one chromosome, and where it is cut. A finger moves the place at which two chromosomes of a fly swap their ends. Another moves the gene for the eyes,
// whose place is not known, until it is parted from the other two as often as a real draw of eggs says.
visual('biology-inherit-crossing', (stage) => {
  // Places on the second chromosome of the fruit fly in centimorgans, as FlyBase has them: body (black) 48.5, eyes (cinnabar) 57.5, wings (vestigial) 67.0. OpenStax Biology 2e has 65.5 for the wings.
  const BODY = 48.5, EYES = 57.5, WINGS = 67, FROM = 43, TO = 71;
  let cut = 45, guess = 51.5, eggs = 1000, round_ = 3;
  /** Genes between which a swap falls are parted: which of the three, in their order, come from the other chromosome. */
  const places = () => ({ body: BODY, eyes: guess, wings: WINGS });

  /** A real draw: each egg has one swap somewhere on this piece with a chance of 1 in 100 for each centimorgan, else none. How many were parted. */
  function count(n, seed) {
    let s = (seed * 2654435761 + n) >>> 0, one = 0, two = 0;
    const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < n; i++) {
      if (next() >= (TO - FROM) / 100) continue;
      const at = FROM + next() * (TO - FROM);
      if (at > BODY && at < EYES) one++;
      if (at > EYES && at < WINGS) two++;
    }
    return [one, two];
  }
  const counted = () => count(eggs, round_), expected = () => [Math.abs(guess - BODY), Math.abs(WINGS - guess)].map((d) => d * eggs / 100);

  const W = 360, H = 312, L = 12, R = 300, X = (v) => L + (v - FROM) / (TO - FROM) * (R - L), V = (x) => FROM + (x - L) / (R - L) * (TO - FROM);
  const svg = stage.svg(W, H, 'Two chromosomes of a fly that swap their ends, the two flies that come of it, and how often genes were parted');
  const all = svg.group(), TOPS = [22, 52], NEXT = [112, 160], MAP = 226;
  /** A chromosome from pieces: [from, to, color], with its three genes. which: for each gene, whether it is the changed one. */
  function rod(y, pieces, which) {
    for (const [a, b, c] of pieces) if (b > a) all.add('path', { d: `M${X(a)} ${y}H${X(b)}`, class: c, style: 'stroke-width:15;stroke-linecap:butt;stroke-opacity:.38' });
    for (const [gene, at] of Object.entries(places())) {
      const on = which[gene];
      all.add('rect', { x: X(at) - 9, y: y - 9, width: 18, height: 18, rx: 4, class: on ? 'c' : 'a', style: `fill:${on ? 'var(--c)' : 'var(--card)'};stroke-width:2` });
      all.add('text', { x: X(at), y: y + 5, class: 'middle', style: `stroke:none;font-weight:600;fill:var(${on ? '--card' : '--text'})` }, { body: 'b', eyes: 'e', wings: 'w' }[gene]);
    }
  }
  /** A fly from above: black or not, with bright or dull red eyes, with long or short wings. */
  function fly(x, y, { body, eyes, wings }) {
    const g = all.group({ transform: `translate(${x} ${y})` }), tone = body ? '#3a3331' : 'color-mix(in srgb, var(--warn) 45%, var(--card))';
    for (const s of [-1, 1]) {
      for (const [a, b] of [[-7, -5], [0, 1], [6, 7]]) g.add('path', { d: `M${a} 0l${b} ${s * 15}`, style: 'stroke:var(--text);stroke-width:1.2' });
      const long = wings ? 9 : 27;
      g.add('path', { d: `M-4 ${s * 3}Q${6 + long * 0.4} ${s * (wings ? 11 : 15)} ${4 + long} ${s * (wings ? 6 : 9)}Q${2 + long * 0.5} ${s} -4 ${s * 3}Z`, class: 'f', style: 'fill:var(--tile);stroke-width:1.2' });
    }
    g.add('ellipse', { cx: 9, cy: 0, rx: 11, ry: 5, style: `fill:${tone};stroke:var(--text);stroke-width:1` });
    g.add('ellipse', { cx: -5, cy: 0, rx: 7, ry: 6, style: `fill:${tone};stroke:var(--text);stroke-width:1` });
    g.add('circle', { cx: -15, cy: 0, r: 5, style: `fill:${tone};stroke:var(--text);stroke-width:1` });
    for (const s of [-1, 1]) g.add('circle', { cx: -16, cy: s * 4, r: 3.2, style: `fill:${eyes ? '#ff4f2e' : '#8a1c1c'};stroke:none` });
  }
  const words = ({ body, wings }) => `${body ? 'black' : 'gray'}, ${wings ? 'short' : 'long'} wings`;

  function draw() {
    all.clear();
    const old = { body: 0, eyes: 0, wings: 0 }, changed = { body: 1, eyes: 1, wings: 1 }, x = X(cut);
    rod(TOPS[0], [[FROM, TO, 'a']], old);
    rod(TOPS[1], [[FROM, TO, 'c']], changed);
    all.add('path', { d: `M${x - 9} ${TOPS[0]}L${x + 9} ${TOPS[1]}M${x + 9} ${TOPS[0]}L${x - 9} ${TOPS[1]}`, class: 'e heavy' });
    all.add('text', { x: 306, y: 42 }, 'mother');
    // What comes of it: the left part of one and the right part of the other.
    const mixed = (first) => Object.fromEntries(Object.entries(places()).map(([g, at]) => [g, at < cut ? first : 1 - first]));
    [0, 1].forEach((first) => {
      const y = NEXT[first], m = mixed(first);
      rod(y, first ? [[FROM, cut, 'c'], [cut, TO, 'a']] : [[FROM, cut, 'a'], [cut, TO, 'c']], m);
      fly(328, y - 3, m);
      all.add('text', { x: 356, y: y + 23, class: 'end' }, words(m));
    });
    for (const c of ['halo', 'grip']) all.add('circle', { cx: x, cy: 79, r: c === 'halo' ? 14 : 8, class: `e ${c}` });
    // The map: where the gene for the eyes is thought to be, and how often it would be parted from the others there.
    all.add('path', { d: `M${L} ${MAP}H${R}`, class: 'f heavy' });
    for (const [at, letter] of [[BODY, 'b'], [WINGS, 'w']]) { all.add('path', { d: `M${X(at)} ${MAP - 9}V${MAP + 74}`, class: 'f' }); all.add('text', { x: X(at), y: MAP - 14, class: 'middle strong' }, letter); }
    const g = X(guess), [n1, n2] = counted(), [e1, e2] = expected();
    all.add('path', { d: `M${g} ${MAP + 12}V${MAP + 74}`, class: 'd dashed' });
    all.add('text', { x: R + 8, y: MAP + 5 }, 'the map');
    [[X(BODY), e1, n1], [X(WINGS), e2, n2]].forEach(([other, e, n], i) => {
      const y = MAP + 36 + i * 32, a = Math.min(other, g), b = Math.max(other, g), ok = Math.abs(e - n) <= Math.max(eggs * 0.012, 1.01);
      all.add('path', { d: `M${a} ${y}H${b}`, class: 'd heavy' });
      all.add('text', { x: limit((a + b) / 2, 34, 268), y: y - 8, class: 'd strong middle' }, say(e, 0));
      all.add('text', { x: R + 8, y: y - 3, style: ok ? 'fill:var(--good)' : '' }, `${i ? 'e and w' : 'b and e'}:`);
      all.add('text', { x: R + 8, y: y + 12, class: 'strong', style: ok ? 'fill:var(--good)' : '' }, `${n} ${ok ? '✓' : ''}`);
    });
    all.add('rect', { x: g - 10, y: MAP - 10, width: 20, height: 20, rx: 5, class: 'd', style: 'fill:var(--card);stroke-width:2.5' });
    all.add('text', { x: g, y: MAP + 5, class: 'middle', style: 'stroke:none;font-weight:600;fill:var(--text)' }, 'e');
    all.add('rect', { x: g - 15, y: MAP - 15, width: 30, height: 30, rx: 9, class: 'd halo' });
  }
  stage.drawn(draw);
  stage.numbers(() => `Parted in **${eggs}** eggs: [d:expected here], and **counted** at the right`);
  const swap = (v) => { cut = limit(snap(v, 0.5), 44, 70); if ([BODY, guess, WINGS].some((g) => Math.abs(g - cut) < 0.3)) cut = limit(cut + 0.5, 44, 70); };
  const place = (v) => { guess = limit(snap(v, 0.5), 50.5, 65); if (Math.abs(guess - cut) < 0.3) swap(cut + 0.5); };
  stage.handle({ at: () => [X(cut), 79], way: 'sideways', to: (x) => swap(V(x)), axes: [{ label: 'Where the two chromosomes swap', min: 44, max: 70, step: 0.5, get: () => cut, set: swap, say: (v) => `at ${say(v, 1)}` }] });
  stage.handle({ at: () => [X(guess), MAP], way: 'sideways', to: (x) => place(V(x)), axes: [{ label: 'The place of the gene for the eyes', min: 50.5, max: 65, step: 0.5, get: () => guess, set: place, say: (v) => `at ${say(v, 1)}` }] });
  stage.choice({ label: 'How many eggs are counted', options: ['20 eggs', '1000 eggs'], get: () => (eggs === 20 ? 0 : 1), set: (i) => { eggs = i ? 1000 : 20; } });
  stage.buttons([['Count others', () => { round_++; }]]);
  return {
    checks: {
      between: () => !stage.held && cut > BODY && cut < WINGS, outside: () => !stage.held && (cut > WINGS || cut < BODY),
      // Where both numbers come near the count: that is the right place, or beside it when chance has pulled the count a little.
      map: () => !stage.held && eggs === 1000 && (Math.abs(guess - EYES) <= 0.6 || expected().every((e, i) => Math.abs(e - counted()[i]) <= 12)),
    },
    solve: { between: () => { swap(54); stage.update(); }, outside: () => { swap(69); stage.update(); }, map: () => { eggs = 1000; place(EYES); stage.update(); } },
  };
});
