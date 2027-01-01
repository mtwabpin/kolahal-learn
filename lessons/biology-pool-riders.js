// Genes that travel together: a helpful version arises on one chromosome, and spreads. With it goes the piece of chromosome around it, until crossing over cuts it
// shorter. A finger pulls the generations along, and another a neighbor that does nothing: near the gene it is carried to all.
visual('biology-pool-riders', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const ALL = 200, SHOWN = 24, PLACES = 101, GENE = 50, LAST = 40, LIVE = 0.6, CROSS = [0.25, 1]; // places go by hundredths of the chromosome
  /** Whether each place of each chromosome comes from the first one with the helpful version, for each generation. Without that version 60 of 100 chromosomes are passed on. */
  function sweep(cross, seed) {
    const random = draws(seed);
    let pool = Array.from({ length: ALL }, (_, i) => new Uint8Array(PLACES).fill(i ? 0 : 1));
    const all = [pool];
    for (let g = 0; g < LAST; g++) {
      const pick = () => { for (;;) { const c = pool[Math.floor(random() * ALL)]; if (c[GENE] || random() < LIVE) return c; } };
      pool = Array.from({ length: ALL }, () => {
        const a = pick();
        if (random() >= cross) return a;
        // One crossing at any place: the left part of one, the right part of another.
        const b = pool[Math.floor(random() * ALL)], at = 1 + Math.floor(random() * (PLACES - 1)), c = a.slice();
        if (at > GENE) c.set(b.subarray(at), at); else c.set(b.subarray(0, at), 0);
        return c;
      });
      all.push(pool);
    }
    return all;
  }
  const SEEDS = [14, 13], runs = CROSS.map((c, i) => sweep(c, SEEDS[i]));
  let often = 0, now = 0, neighbor = 88;
  const pool = () => runs[often][now], share = (place, p = pool()) => p.reduce((s, c) => s + c[place], 0) / ALL, count = (place) => pool().slice(0, SHOWN).filter((c) => c[place]).length;
  const svg = stage.svg(360, 326, 'Twenty-four chromosomes as bars, with the pieces that come from the first one that had the helpful version, and two grips');
  const X = (p) => 20 + 3.2 * p, ROW = (i) => 50 + 7.4 * i, BOTTOM = ROW(SHOWN - 1) + 5;
  const rows = Array.from({ length: SHOWN }, (_, i) => { svg.add('rect', { x: X(0), y: ROW(i), width: 320, height: 5, rx: 2.5, style: 'fill:var(--muted);fill-opacity:.25;stroke:none' }); return svg.add('path', { style: 'stroke:var(--info);stroke-width:5;stroke-linecap:butt' }); });
  svg.add('line', { x1: X(GENE), x2: X(GENE), y1: 14, y2: BOTTOM + 4, style: 'stroke:var(--text);stroke-width:1.5' });
  svg.add('text', { x: X(GENE) - 9, y: 29, class: 'strong end' }, 'helpful gene');
  const plumb = svg.add('line', { y1: 24, y2: BOTTOM + 4, class: 'b dashed bold' }), nh = svg.add('circle', { cy: 24, r: 14, class: 'b halo' }), ng = svg.add('circle', { cy: 24, r: 8, class: 'b grip' });
  const ticks = svg.add('path', { class: 'b', style: 'stroke-width:5' });
  const AX = 268, H = 32, area = svg.add('path', { class: 'a area' });
  svg.add('line', { x1: X(0), x2: X(100), y1: AX, y2: AX, class: 'axis' });
  const LINE = 300;
  svg.add('line', { x1: X(0), x2: X(100), y1: LINE, y2: LINE, class: 'axis', style: 'stroke-width:4;stroke-opacity:.35' });
  const filled = svg.add('line', { x1: X(0), y1: LINE, y2: LINE, class: 'e heavy' }), th = svg.add('circle', { cy: LINE, r: 14, class: 'e halo' }), tg = svg.add('circle', { cy: LINE, r: 8, class: 'e grip' });
  function draw() {
    const p = pool();
    rows.forEach((r, i) => {
      let d = '', from = -1;
      for (let k = 0; k <= PLACES; k++) { const on = k < PLACES && p[i][k]; if (on && from < 0) from = k; if (!on && from >= 0) { d += `M${round(X(from) - (from ? 1.6 : 0), 1)} ${ROW(i) + 2.5}H${round(Math.min(X(k - 1) + 1.6, X(100)), 1)}`; from = -1; } }
      svg.set(r, { d });
    });
    svg.set(plumb, { x1: X(neighbor), x2: X(neighbor) });
    for (const c of [nh, ng]) svg.set(c, { cx: X(neighbor) });
    svg.set(ticks, { d: p.slice(0, SHOWN).map((c, i) => (c[neighbor] ? `M${X(neighbor)} ${ROW(i) + 2.5}h0` : '')).join('') });
    svg.set(area, { d: `M${X(0)} ${AX}${Array.from({ length: PLACES }, (_, k) => `L${round(X(k), 1)} ${round(AX - H * share(k, p), 1)}`).join('')}L${X(100)} ${AX}Z` });
    const x = X(now / LAST * 100);
    svg.set(filled, { x2: x });
    for (const c of [th, tg]) svg.set(c, { cx: x });
  }
  stage.drawn(draw);
  stage.numbers(() => `Generation **${now}** | helpful: **${count(GENE)}** of ${SHOWN} | [b:neighbor]: **${count(neighbor)}**`);
  const setNow = (v) => { now = limit(Math.round(v), 0, LAST); };
  const setNeighbor = (v) => { neighbor = limit(Math.round(v), GENE + 5, 98); };
  stage.handle({ at: () => [X(neighbor), 24], to: (x) => setNeighbor((x - 20) / 3.2), way: 'sideways', axes: [{ label: 'The place of the neighbor', min: GENE + 5, max: 98, step: 1, get: () => neighbor, set: setNeighbor, say: (v) => `${round(v - GENE, 0)} hundredths of the chromosome from the gene` }] });
  stage.handle({ at: () => [X(now / LAST * 100), LINE], to: (x) => setNow((x - 20) / 320 * LAST), way: 'sideways', axes: [{ label: 'Generation', min: 0, max: LAST, step: 1, get: () => now, set: setNow, say: (v) => `generation ${round(v, 0)}` }] });
  stage.choice({ label: 'Crossing over', options: ['Crossing is rare', 'Crossing is common'], get: () => often, set: (i) => { often = i; } });
  const go = (o, g, n) => () => { often = o; now = g; neighbor = n; stage.update(); };
  const look = (cross, seed) => { const r = sweep(cross, seed), f = r.findIndex((p) => share(GENE, p) === 1), e = r[LAST], w = (v) => { let a = GENE, b = GENE; while (a > 0 && share(a - 1, e) >= v) a--; while (b < 100 && share(b + 1, e) >= v) b++; return [a, b]; }; return f < 0 ? null : { seed, f, high: w(0.85), half: w(0.5), shown: [55, 60, 65, 70, 75, 80, 88].map((k) => e.slice(0, SHOWN).filter((c) => c[k]).length) }; };
  return {
    numbers: () => CROSS.map((c) => { const out = []; for (let s = 1; s < 60 && out.length < 6; s++) { const l = look(c, s); if (l) out.push(JSON.stringify(l)); } return out; }),
    checks: {
      sweep: () => !stage.held && share(GENE) === 1,
      ride: () => !stage.held && share(GENE) === 1 && count(neighbor) >= 20,
      short: () => !stage.held && often === 1 && share(GENE) === 1 && neighbor <= GENE + 25 && count(neighbor) <= 12,
    },
    solve: { sweep: go(0, LAST, 88), ride: go(0, LAST, 60), short: go(1, LAST, 72) },
  };
});
