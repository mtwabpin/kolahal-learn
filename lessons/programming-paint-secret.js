// A secret color agreed in public: two people each keep one paint for themselves and swap mixtures. The pots below come out the same.
visual('programming-paint-secret', (stage) => {
  const W = 360, H = 320, A = 78, B = 282, TOP = 52, LOW = 158, HIDDEN = 285;
  let a = 200, b = 330, trial = 60, spy = false, moved = [false, false]; // hues. trial: the paint that is tried in place of Ada's
  // Mixing is the mean of the three parts of a color, a rough picture of what paint does.
  const paint = (hue) => { const f = (n) => { const k = (n + hue / 30) % 12, s = 0.7, l = 0.55; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
  const COMMON = paint(50), mix = (...list) => [0, 1, 2].map((i) => list.reduce((s, c) => s + c[i], 0) / list.length), css = (c) => `rgb(${c.map(Math.round).join()})`;
  const ada = () => (spy ? HIDDEN : a), near = () => Math.abs(trial - HIDDEN) <= 6;
  const svg = stage.svg(W, H, 'Paint of two people at the sides, and between them what everyone can see');
  const shapes = svg.group();
  /** A pot at [x, y] with paint, and below it what is in it: a small square for each part. */
  function pot(x, y, color, parts, words, wide = 58) {
    shapes.add('path', { d: `M${x - wide / 2} ${y - 20}h${wide}l-5 40h${10 - wide}z`, class: 'bold', style: `fill:${color ? css(color) : 'var(--card)'};stroke:var(--text)` });
    if (!color) shapes.add('text', { x, y: y + 7, class: 'middle strong', style: 'stroke:none' }, '?');
    parts.forEach((c, i) => shapes.add('rect', { x: x - parts.length * 6.5 + i * 13 + 1, y: y + 25, width: 11, height: 9, rx: 2, style: `fill:${c ? css(c) : 'var(--card)'};stroke:var(--text);stroke-width:1` }));
    if (words) shapes.add('text', { x, y: y - 27, class: 'middle' }, words);
  }
  const flow = (d) => shapes.add('path', { d, class: 'f', style: 'stroke-opacity:.8' });
  const strip = (x, hue) => {
    for (let k = 0; k < 36; k++) shapes.add('rect', { x: x - 6, y: TOP - 22 + k * 5, width: 12, height: 5.5, class: 'plain', style: `fill:${css(paint(k * 10 + 5))}` });
    const y = TOP - 22 + hue / 2;
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  };
  const place = (x, hue) => [x, TOP - 22 + hue / 2];
  function draw() {
    shapes.clear();
    const pa = paint(ada()), pb = paint(b), ma = mix(COMMON, pa), mb = mix(COMMON, pb);
    shapes.add('rect', { x: 118, y: 0, width: 124, height: H - 2, rx: 12, class: 'f area plain', style: 'fill-opacity:.12' });
    shapes.add('text', { x: 180, y: H - 9, class: 'middle' }, 'all can see this');
    if (!spy) {
      flow(`M${A + 30} ${TOP}C130 ${TOP} 150 90 150 ${LOW - 46}M180 ${TOP + 36}L156 ${LOW - 46}`);
      flow(`M${B - 30} ${TOP}C230 ${TOP} 210 90 210 ${LOW - 46}M180 ${TOP + 36}L204 ${LOW - 46}`);
      flow(`M${A} ${TOP + 36}V${TOP + 155}M${B} ${TOP + 36}V${TOP + 155}`);
      flow(`M150 ${LOW + 36}C150 ${LOW + 66} ${B - 60} ${LOW + 40} ${B - 20} ${LOW + 58}M210 ${LOW + 36}C210 ${LOW + 66} ${A + 60} ${LOW + 40} ${A + 20} ${LOW + 58}`);
      strip(18, a);
      strip(342, b);
      pot(A, TOP, pa, [pa], 'Ada\'s secret');
      pot(B, TOP, pb, [pb], 'Ben\'s secret');
      pot(180, TOP, COMMON, [COMMON], 'shared');
      pot(150, LOW, ma, [COMMON, pa], 'Ada\'s mix', 50);
      pot(210, LOW, mb, [COMMON, pb], 'Ben\'s mix', 50);
      pot(A, LOW + 104, mix(COMMON, pa, pb), [COMMON, pa, pb], 'Ada has');
      pot(B, LOW + 104, mix(COMMON, pa, pb), [COMMON, pa, pb], 'Ben has');
      pot(180, LOW + 104, mix(COMMON, pa, COMMON, pb), [COMMON, COMMON, pa, pb], '', 50);
    } else {
      const pt = paint(trial), mt = mix(COMMON, pt);
      strip(18, trial);
      flow(`M${A} ${TOP + 36}V${LOW - 46}M180 ${TOP + 36}C180 90 130 100 104 ${LOW - 46}`);
      pot(A, TOP, pt, [pt], 'your try');
      pot(180, TOP, COMMON, [COMMON], 'shared');
      pot(B, TOP, null, [null], 'Ada\'s secret');
      pot(180, LOW, ma, [COMMON, null], 'Ada\'s mix');
      pot(A + 6, LOW, mt, [COMMON, pt], 'try + shared', 58);
      flow(`M${B - 30} ${TOP}C230 ${TOP} 205 90 196 ${LOW - 46}M180 ${TOP + 36}V${LOW - 46}`);
      // The two mixtures side by side, to compare.
      shapes.add('rect', { x: 118, y: 226, width: 62, height: 60, class: 'plain', style: `fill:${css(mt)}` });
      shapes.add('rect', { x: 180, y: 226, width: 62, height: 60, class: 'plain', style: `fill:${css(ma)}` });
      shapes.add('rect', { x: 118, y: 226, width: 124, height: 60, rx: 4, class: near() ? 'd heavy' : 'f' });
      shapes.add('text', { x: 108, y: 261, class: 'end' }, 'with your try');
      shapes.add('text', { x: 252, y: 261 }, 'Ada\'s mix');
    }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (!spy) return 'Ada and Ben have the same color';
    const far = Math.max(...mix(COMMON, paint(trial)).map((v, i) => Math.abs(v - mix(COMMON, paint(HIDDEN))[i])));
    return near() ? 'The mixtures are [d:the same]' : far > 45 ? 'The mixtures are far apart' : far > 18 ? 'Not the same yet' : 'Nearly the same';
  });
  const first = stage.handle({ at: () => place(18, spy ? trial : a), way: 'upright', to: (x, y) => { const v = limit((y - TOP + 22) * 2, 0, 355); if (spy) trial = v; else { a = v; moved[0] = true; } },
    axes: [{ label: 'Color of the left secret', min: 0, max: 355, step: 5, get: () => (spy ? trial : a), set: (v) => { if (spy) trial = v; else { a = v; moved[0] = true; } } }] });
  const second = stage.handle({ at: () => place(342, b), way: 'upright', to: (x, y) => { b = limit((y - TOP + 22) * 2, 0, 355); moved[1] = true; },
    axes: [{ label: 'Color of the right secret', min: 0, max: 355, step: 5, get: () => b, set: (v) => { b = v; moved[1] = true; } }] });
  stage.again.push(() => { first.show(true); second.show(!spy); });
  stage.choice({ label: 'Whose view', options: ['Ada and Ben', 'You listen'], get: () => Number(spy), set: (i) => { spy = i === 1; } });
  const far = (v, w) => Math.abs(v - w) > 30;
  return {
    checks: { same: () => !spy && moved[0] && moved[1] && far(a, 200) && far(b, 330) && !stage.held, spy: () => spy && near() && !stage.held },
    solve: { same: () => { [spy, a, b, moved] = [false, 120, 225, [true, true]]; stage.update(); }, spy: () => { [spy, trial] = [true, HIDDEN]; stage.update(); } },
  };
});
