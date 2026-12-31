// CRISPR: a finger chooses the letters that the guide is made from. The scissors cut wherever these letters stand, also in the
// wrong place. Below, the guide on the opened DNA, and what the cell makes of the cut.
visual('biology-guide-cut', (stage) => {
  const COLS = 20, ROWS = 8, FROM = 82, LONG = 30, WRONG = 92, PARTNER = { A: 'T', T: 'A', G: 'C', C: 'G' };
  // 160 letters. Lines 5 and 6 have the gene. Two more places look much like it, as related genes do: every eighth letter is another one.
  const GENE = 'GATTCAGGCTAACGTTGCATCCGAGTATGC', other = (c, by) => 'ACGT'['ACGT'.indexOf(c) + by & 3];
  const like = (first) => [...GENE].map((c, i) => (i % 8 === first ? other(c, 1 + (i >> 3) % 3) : c)).join('');
  const TEXT = `CCTTATAGACGGTGTAAATC${'TG'}${like(3)}${'CACTTAGG'}${'TTTCGAACCTGTCTACGGTT'}${'AC'}${GENE}${'CTGACCAA'}${'GG'}${like(7)}${'TATTCCGA'}`;
  let at = 24, long = 4, pattern = 0, step = 0; // step: 0 aims, 1 has cut, 2 is repaired

  const guide = () => TEXT.slice(at, at + long);
  const places = () => { const out = []; for (let i = 0; i + long <= TEXT.length; i++) if (TEXT.startsWith(guide(), i)) out.push(i); return out; };
  /** The cut is before this letter: three letters from the end of the guide, as the real scissors do it. */
  const cutAt = (place) => place + long - 3;
  const inGene = (place) => place >= FROM && place + long <= FROM + LONG;
  const close = () => Math.abs(cutAt(at) - WRONG - 0.5) <= 6;

  const W = 360, H = 306, X = (i) => 18.5 + (i % COLS) * 17, Y = (i) => 14 + Math.floor(i / COLS) * 22;
  const svg = stage.svg(W, H, 'A text of 160 letters of DNA with a gene in it. Below, a part of it enlarged, with the guide on it');
  const cell = (into, i, more) => into.add('rect', { x: X(i) - 8.5, y: Y(i) - 10, width: 17, height: 20, ...more });
  for (let i = FROM; i < FROM + LONG; i++) cell(svg, i, { class: 'e area plain' });
  const marks = svg.group();
  const wrong = cell(svg, WRONG, { rx: 4, class: 'c solid plain' });
  const letters = [...TEXT].map((c, i) => svg.add('text', { x: X(i), y: Y(i) + 5, class: `middle ${i === WRONG ? 'on' : ''}`, style: i === WRONG ? '' : 'stroke:none;fill:var(--text)' }, c));
  const over = svg.group(), halo = svg.add('circle', { r: 15, class: 'b bold', style: 'fill:none' });
  svg.add('text', { x: 10, y: 192, class: 'e' }, 'shaded: the gene');
  svg.add('text', { x: 350, y: 192, class: 'c end' }, 'red: a wrong letter');
  const zoom = svg.group();

  function big(x, y, letter, style, quiet) {
    const c = { A: 'c', T: 'a', U: 'a', G: 'd', C: 'b' }[letter];
    zoom.add('rect', { x: x - 8.5, y: y - 11, width: 17, height: 22, rx: 4, class: `${c} ${quiet ? 'area' : 'solid'}`, style: `stroke:none;${style ?? ''}` });
    zoom.add('text', { x, y: y + 5, class: `middle ${quiet ? '' : 'on'}`, style: quiet ? 'stroke:none;fill:var(--text)' : '' }, letter);
  }
  function draw() {
    marks.clear();
    over.clear();
    zoom.clear();
    const found = places();
    for (const p of found) for (let k = 0; k < long; k++) cell(marks, p + k, { class: 'b plain area', style: 'fill-opacity:.55' });
    if (step) for (const p of found) { const c = cutAt(p); over.add('path', { d: `M${X(c) - 8.5} ${Y(c) - 11}v22`, class: 'c', style: 'stroke-width:4' }); }
    const fixed = step === 2 && pattern && close() && found.length === 1 && inGene(at);
    svg.set(wrong, { class: `${fixed ? 'd' : 'c'} solid plain` });
    letters.forEach((e, i) => { if (i === WRONG) svg.set(e, {}, fixed ? 'T' : TEXT[i]); });
    svg.set(halo, { cx: X(at), cy: Y(at) });

    // Enlarged: the guide and two letters on each side of it.
    const first = Math.max(0, at - 2), last = Math.min(TEXT.length, at + long + 2), n = last - first, left = 196 - n * 9.5 + 9.5, cut = cutAt(at);
    const part = step === 1 ? 7 : 0, xOf = (i) => left + (i - first) * 19 + (step ? (i < cut ? -part : part) : 0), UP = 216, LOW = 290, open = (i) => step < 2 && i >= at && i < at + long;
    if (step < 2) zoom.add('rect', { x: xOf(at) - 16, y: 204, width: xOf(at + long - 1) - xOf(at) + 32, height: 98, rx: 26, class: 'f area plain' });
    const lost = (i) => step === 2 && !pattern && (i === cut || i === cut - 1);
    for (let i = first; i < last; i++) {
      const letter = i === WRONG && fixed ? 'T' : TEXT[i], up = open(i) ? UP : step === 2 ? 240 : 230, low = open(i) ? LOW : step === 2 ? 264 : 278;
      if (lost(i)) { zoom.add('path', { d: `M${xOf(i) - 5} ${up}h10M${xOf(i) - 5} ${low}h10`, class: 'c bold' }); continue; }
      big(xOf(i), up, letter);
      big(xOf(i), low, PARTNER[letter]);
      if (open(i)) big(xOf(i), LOW - 24, letter === 'T' ? 'U' : letter, '', true);
    }
    const x = (xOf(cut) + xOf(cut - 1)) / 2;
    if (step < 2) zoom.add('path', { d: `M${x} ${UP - 14}v28M${x} ${LOW - 12}v24`, class: 'c', style: `stroke-width:${step ? 4 : 2};${step ? '' : 'stroke-dasharray:3 5'}` });
    zoom.add('text', { x: 6, y: step === 2 ? 257 : 235 }, 'DNA');
    if (step < 2) zoom.add('text', { x: 6, y: LOW - 19, class: 'strong' }, 'guide');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = places().length;
    if (step === 2) return pattern ? (n === 1 && inGene(at) && close() ? 'The wrong letter is **replaced**' : n > 1 ? `Repaired, but it was cut at **${n}** places` : 'Repaired. The red letter is **too far** from the cut') : '**Letters are lost** where it was cut';
    return `${step ? 'Cut at' : 'The guide fits at'} **${n}** ${n === 1 ? 'place' : 'places'}`;
  });
  const put = (i) => { const row = Math.floor(limit(i, 0, TEXT.length - 1) / COLS), col = limit(i - row * COLS, 0, COLS - long), to = row * COLS + col; if (to !== at) step = 0; at = to; };
  stage.handle({
    at: () => [X(at), Y(at)],
    to: (x, y) => put(limit(Math.round((y - 14) / 22), 0, ROWS - 1) * COLS + limit(Math.round((x - 18.5) / 17), 0, COLS - long)),
    axes: [
      { label: 'The guide, along the line', min: 1, max: COLS, step: 1, get: () => at % COLS + 1, set: (v) => put(Math.floor(at / COLS) * COLS + v - 1), say: () => `letter ${at % COLS + 1}, ${[...guide()].join(' ')}` },
      { label: 'The guide, which line', min: 1, max: ROWS, step: 1, get: () => Math.floor(at / COLS) + 1, set: (v) => put((v - 1) * COLS + at % COLS), say: (v) => `line ${v}` },
    ],
  });
  stage.stepper({ label: 'Letters in the guide', color: 'b', min: 4, max: 10, get: () => long, set: (v) => { long = v; step = 0; put(at); } });
  stage.choice({ label: 'What the cell gets for the repair', options: ['No pattern', 'With a pattern'], get: () => pattern, set: (i) => { pattern = i; if (step === 2) step = 1; } });
  stage.buttons([[() => ['Cut', 'Let the cell repair it', 'Before the cut'][step], () => { step = (step + 1) % 3; }]]);
  const go = (a, l, p, s) => () => { [at, long, pattern, step] = [a, l, p, s]; stage.update(); };
  return {
    checks: {
      gene: () => step > 0 && inGene(at), single: () => step > 0 && inGene(at) && places().length === 1,
      replace: () => step === 2 && pattern === 1 && inGene(at) && places().length === 1 && close(),
    },
    solve: { gene: go(86, 4, 0, 1), single: go(86, 8, 0, 1), replace: go(86, 8, 1, 2) },
    film: {
      gene: async (f) => { await f.set(0, 7, 5); await f.press('Cut', 1); },
      single: async (f) => { await f.set(1, 8); await f.press('Cut', 1); },
      replace: async (f) => { await f.set(2, 1); await f.press('Let the cell repair it', 1); },
    },
  };
});
