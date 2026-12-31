// A gel: a finger cuts a piece of DNA at two places, and sees where its pieces come to lie among pieces of known length.
// Short ones get through the gel faster, so they are further down.
visual('biology-gel-cuts', (stage) => {
  // Lengths in thousands of base pairs.
  const ALL = 10, KNOWN = [10, 6, 4, 3, 2, 1, 0.5], SAMPLE = [5, 3.5, 1.5], END = 60;
  const cuts = [1, 3.5];
  let time = 0;
  const pieces = () => [cuts[0], cuts[1] - cuts[0], ALL - cuts[1]];
  /** How far a piece has come, in units of the drawing: the longer it is, the less. */
  const way = (length) => (174 - 48.5 * Math.log(length / 0.5)) * time / END;
  const kinds = () => new Set(pieces()).size, ran = () => time >= 40;
  const same = () => pieces().sort((a, b) => b - a).every((l, i) => l === SAMPLE[i]);

  const W = 360, H = 326, LEFT = 24, WIDE = 312, DNA = 50, WELL = 130, GEL = 106, X = (k) => LEFT + k / ALL * WIDE;
  const svg = stage.svg(W, H, 'A piece of DNA with two cuts. Below, a gel with three lanes: known lengths, your pieces and a sample');
  const word = (l) => (l < 1 ? '500' : `${Math.floor(l)}${l < 10 ? '' : ' '}${l % 1 ? '500' : '000'}`);
  const bars = ['a', 'b', 'd'].map((c) => svg.add('path', { class: c, style: 'stroke-width:12;stroke-linecap:butt' })), sizes = bars.map(() => svg.add('text', { class: 'middle', style: 'fill:var(--text)' }));
  const knives = [18, 82].map((y) => ({ y, line: svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5' }), halo: svg.add('circle', { cy: y, r: 14, class: 'c halo' }), grip: svg.add('circle', { cy: y, r: 8, class: 'c grip' }) }));

  svg.add('rect', { x: 50, y: GEL, width: 306, height: H - GEL - 2, rx: 10, class: 'f', style: 'fill:var(--tile);stroke-opacity:.6' });
  // The gel is a mesh: a few of its threads.
  let mesh = '';
  for (let i = 0; i < 26; i++) { const x = 56 + (i * 0.618) % 1 * 268, y = GEL + 38 + (i * 0.755) % 1 * 164; mesh += `M${x} ${y}q${10 + i % 9} ${i % 2 ? 14 : -10} ${24} ${i % 3 * 6}`; }
  svg.add('path', { d: mesh, class: 'grid', style: 'stroke-opacity:.8' });
  const LANES = [[78, 'known'], [196, 'yours'], [318, 'sample']];
  for (const [x, name] of LANES) { svg.add('path', { d: `M${x - 20} ${WELL + 1}v5h40v-5`, class: 'f bold' }); svg.add('text', { x, y: WELL - 6, class: 'middle' }, name); }
  svg.add('text', { x: 38, y: WELL + 9, class: 'strong end' }, '−');
  svg.add('text', { x: 12, y: H - 8, class: 'strong middle' }, '+');
  const scale = KNOWN.map((l) => ({ l, text: svg.add('text', { x: 46, class: 'end', style: 'font-size:12px' }, word(l)) }));
  const gel = svg.group();
  const band = (x, l, className, from = -20, to = 20) => gel.add('path', { d: `M${x + from} ${WELL + 8 + way(l)}H${x + to}`, class: className, style: `stroke-width:${round(3.5 + l * 0.35, 1)};stroke-linecap:butt` });
  function draw() {
    const list = pieces();
    let from = 0;
    list.forEach((l, i) => {
      svg.set(bars[i], { d: `M${X(from) + (i ? 1.5 : 0)} ${DNA}H${X(from + l) - (i < 2 ? 1.5 : 0)}` });
      // The words of the first two are on the side where no point is.
      svg.set(sizes[i], { x: limit(X(from + l / 2), 22, 338), y: i === 0 ? DNA + 24 : DNA - 14 }, word(l));
      from += l;
    });
    // Beside a point there may be no room for a length: then it is only at its band.
    svg.show(sizes[1], X(cuts[0]) + 16 < X((cuts[0] + cuts[1]) / 2) - 17);
    svg.show(sizes[2], (X(cuts[1]) + X(ALL)) / 2 - 17 > X(cuts[0]) + 16);
    svg.show(sizes[0], X(cuts[0] / 2) + 17 < X(cuts[1]) - 16);
    knives.forEach(({ y, line, halo, grip }, i) => {
      const x = X(cuts[i]);
      svg.set(line, { d: `M${x} ${y}V${DNA + (i ? -9 : 9)}` });
      for (const e of [halo, grip]) svg.set(e, { cx: x });
    });
    gel.clear();
    for (const { l, text } of scale) { band(LANES[0][0], l, 'f'); svg.set(text, { y: WELL + 12 + way(l) }); svg.show(text, ran() || l === 10 && time > 25); }
    for (const l of SAMPLE) {
      band(LANES[2][0], l, 'e');
      if (ran()) gel.add('path', { d: `M${LANES[1][0] + 84} ${WELL + 8 + way(l)}H${LANES[2][0] - 26}`, class: 'e dashed', style: 'stroke-opacity:.6' });
    }
    const x = LANES[1][0];
    list.forEach((l, i) => {
      const twins = list.flatMap((m, k) => (m === l ? [k] : [])), part = 40 / twins.length, at = twins.indexOf(i);
      band(x, l, 'abd'[i], -20 + at * part, -20 + (at + 1) * part);
    });
    if (ran()) [...new Set(list)].sort((a, b) => b - a).forEach((l, i) => {
      const n = list.filter((m) => m === l).length;
      gel.add('text', { x: i % 2 ? x - 25 : x + 25, y: WELL + 12.5 + way(l), class: i % 2 ? 'end' : '', style: 'fill:var(--text)' }, `${n > 1 ? `${n} × ` : ''}${word(l)}`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (time ? `Three pieces | **${kinds() === 3 ? 'three bands' : kinds() === 2 ? 'two bands' : 'one band'}**${ran() && same() ? ' | like the sample' : ''}` : 'All pieces are still at the top'));
  const put = (i, v) => { const k = Math.round(v * 2) / 2; cuts[i] = i ? limit(k, cuts[0] + 0.5, ALL - 0.5) : limit(k, 0.5, cuts[1] - 0.5); };
  knives.forEach(({ y }, i) => stage.handle({
    at: () => [X(cuts[i]), y], way: 'sideways', to: (x) => put(i, (x - LEFT) / WIDE * ALL),
    axes: [{ label: i ? 'The second cut' : 'The first cut', min: 0.5, max: 9.5, step: 0.5, get: () => cuts[i], set: (v) => put(i, v), say: (v) => `at ${word(v)}` }],
  }));
  stage.slider({ label: 'Time with the current on', color: 'e', min: 0, max: END, step: 5, get: () => time, set: (v) => { time = v; }, say: (v) => `${v} min` });
  const go = (a, b) => () => { [cuts[0], cuts[1], time] = [a, b, END]; stage.update(); };
  return {
    checks: { run: () => time === END, twins: () => ran() && kinds() === 2, sample: () => ran() && same() },
    solve: { run: () => { time = END; stage.update(); }, twins: go(1, 5.5), sample: go(1.5, 5) },
  };
});
