// Three pieces of wood with their rings, one year each. A finger slides a beam along the years until its wide and narrow rings fit those of the tree above it.
visual('people-know-rings', (stage) => {
  const W = 360, H = 306, L = 15, FROM = 1811, TO = 1921, K = 3, TALL = 52;
  // Invented wood: a weather that all three share, and a little of its own for each. The same numbers each time.
  let seed = 354;
  const chance = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, weather = {};
  for (let y = 1805, m = 0; y < 1925; y++) { m = 0.25 * m + (chance() * 2 - 1); weather[y] = m; }
  const wood = (name, c, from, count, top) => ({ name, c, from, true: from, count, top, rings: Array.from({ length: count }, (_, i) => limit(0.55 + 0.34 * weather[from + i] + 0.16 * (chance() * 2 - 1), 0.12, 1)) });
  const PIECES = [wood('Tree felled in 1920', 'd', 1866, 55, 46), wood('Beam from a house', 'b', 1834, 55, 132), wood('Beam from a mill', 'a', 1812, 39, 218)];
  PIECES[1].from = 1818; PIECES[2].from = 1876;
  const X = (y) => L + (y - FROM) * K, last = (p) => p.from + p.count - 1;
  /** In how many of the shared years both rings are wider than the ring before, or both narrower: [years, how many agree]. */
  function agree(a, b) {
    let all = 0, same = 0;
    for (let i = 1; i < a.count; i++) { const j = a.from + i - b.from; if (j < 1 || j >= b.count) continue; all++; if ((a.rings[i] > a.rings[i - 1]) === (b.rings[j] > b.rings[j - 1])) same++; }
    return [all, same];
  }

  const svg = stage.svg(W, H, 'Three strips of wood with the widths of their rings, along the years 1811 to 1921');
  for (let y = 1820; y <= 1920; y += 20) { svg.add('path', { d: `M${X(y + 0.5)} 22V${H - 32}`, class: 'grid' }); svg.add('text', { x: X(y + 0.5), y: 14, class: 'middle' }, y); }
  const strips = PIECES.map((p, i) => {
    const g = svg.group();
    g.add('rect', { y: p.top, width: p.count * K, height: TALL, rx: 3, class: `${p.c} area`, style: 'fill-opacity:.14;stroke-opacity:.5' });
    let d = `M0 ${p.top + TALL}`;
    p.rings.forEach((w, k) => { d += `L${round((k + 0.5) * K, 1)} ${round(p.top + TALL - w * (TALL - 4), 1)}`; });
    const line = d.replace(/^M[^L]+L/, 'M');
    g.add('path', { d: `${d}L${p.count * K} ${p.top + TALL}Z`, class: `${p.c} area plain`, style: 'fill-opacity:.45' });
    g.add('path', { d: line, class: p.c, style: 'stroke-width:1.8' });
    return { ...g, line, name: svg.add('text', { class: p.c, style: 'font-weight:600' }, p.name) };
  });
  // The curve of the piece above, laid over the beam where they share years.
  const clips = [1, 2].map((i) => { const id = `rings${i}-${Math.round(performance.now() * 1000)}`, c = svg.add('clipPath', { id }), r = svg.set(document.createElementNS('http://www.w3.org/2000/svg', 'rect'), {}); c.append(r); return { r, g: svg.group({ 'clip-path': `url(#${id})` }) }; });
  const ghosts = clips.map(({ g }, i) => g.add('path', { d: strips[i].line, style: 'stroke:var(--text);stroke-width:1.5;stroke-dasharray:2 3' }));
  const grips = [1, 2].map((i) => { const g = svg.group(), c = PIECES[i].c; g.add('circle', { r: 14, class: `${c} halo` }); g.add('path', { d: 'M-9 0H9M-5 -5L-10 0L-5 5M5 -5L10 0L5 5', class: `${c} bold` }); return g; });

  function draw() {
    // Half a millimeter of finger is a year, so let go beside the right place counts as the right place.
    if (!stage.held) for (const p of PIECES) if (Math.abs(p.from - p.true) === 1) p.from = p.true;
    PIECES.forEach((p, i) => {
      const x = X(p.from), w = p.count * K, right = x + w / 2 > W / 2;
      svg.set(strips[i].root, { transform: `translate(${x} 0)` });
      svg.set(strips[i].name, { x: i ? x + w / 2 + (right ? -22 : 22) : right ? x + w : x, y: i ? p.top + TALL + 20 : p.top - 7, class: `${p.c}${right ? ' end' : ''}` });
      if (!i) return;
      const a = PIECES[i - 1];
      svg.set(clips[i - 1].r, { x, y: p.top, width: w, height: TALL });
      svg.set(ghosts[i - 1], { transform: `translate(${X(a.from)} ${p.top - a.top})` });
      svg.set(grips[i - 1].root, { transform: `translate(${x + w / 2} ${p.top + TALL + 15})` });
    });
  }
  stage.drawn(draw);
  const fit = (i) => { const [n, k] = agree(PIECES[i - 1], PIECES[i]); return n < 12 ? 'too few shared' : `${k} of ${n} agree`; };
  stage.numbers(() => [1, 2].map((i) => `[${PIECES[i].c}:${i === 1 ? 'House' : 'Mill'}:] last ring ${last(PIECES[i])}, ${fit(i)}`).join(' | '));
  for (const i of [1, 2]) {
    const p = PIECES[i], most = TO - p.count, set = (v) => { p.from = limit(Math.round(v), FROM, most); };
    stage.handle({ at: () => [X(p.from) + p.count * K / 2, p.top + TALL + 15], to: (x) => set((x - p.count * K / 2 - L) / K + FROM), way: 'sideways', axes: [{ label: `First year of the ${p.name.toLowerCase()}`, min: FROM, max: most, step: 1, get: () => p.from, set, say: (v) => `${v}, ${fit(i)}` }] });
  }
  const ok = (i) => !stage.held && PIECES[i].from === PIECES[i].true, go = (...list) => () => { for (const i of list) PIECES[i].from = PIECES[i].true; stage.update(); };
  return { checks: { house: () => ok(1), mill: () => ok(1) && ok(2) }, solve: { house: go(1), mill: go(1, 2) } };
});
