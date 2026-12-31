// One earthquake wave in three windows, each a tenth as high as the one above it. The wave is pulled at its crest in any of them.
// The magnitude is as Richter defined it: at 100 km, his instrument drew a crest of 1 mm for magnitude 3, and 10 times that for each step.
visual('math-quake-windows', (stage) => {
  const LEFT = 62, RIGHT = 352, HIGH = 88, FULL = 38, PEAK = 168;
  const WINDOWS = [{ top: 4, magnitude: 5, name: '10 cm' }, { top: 98, magnitude: 4, name: '1 cm' }, { top: 192, magnitude: 3, name: '1 mm' }].map((w) => ({ ...w, base: w.top + HIGH / 2 }));
  let magnitude = 3.6;
  const height = (m) => 10 ** (m - 3); // of the crest, in mm
  /** The shape of the wave, 1 at its crest: it comes fast and dies away slowly. */
  const shape = (x) => Math.exp(-(((x - PEAK) / (x < PEAK ? 34 : 88)) ** 2)) * Math.cos((x - PEAK) / 22 * TAU);

  const svg = stage.svg(360, 328, 'The wave of an earthquake in three windows, each ten times closer than the one above');
  WINDOWS.forEach(({ top }, i) => svg.add('clipPath', { id: `quake-window-${i}` }).append(svg.add('rect', { x: LEFT, y: top, width: RIGHT - LEFT, height: HIGH })));
  WINDOWS.forEach(({ top, base, name }, i) => {
    const next = WINDOWS[i + 1], tenth = FULL / 10 * HIGH / 2 / FULL;
    if (next) {
      // What the window below shows of this one.
      svg.add('path', { d: `M${LEFT} ${base - tenth}H${RIGHT}V${base + tenth}H${LEFT}Z`, class: 'b area plain' });
      svg.add('path', { d: `M${LEFT} ${base + tenth}L${LEFT - 8} ${base + tenth}V${next.top + HIGH / 2}H${LEFT}`, class: 'b' });
    }
    svg.add('rect', { x: LEFT, y: top, width: RIGHT - LEFT, height: HIGH, rx: 6, class: 'f' });
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: base, y2: base, class: 'grid' });
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: base - FULL, y2: base - FULL, class: 'grid' });
    svg.add('text', { x: LEFT - 14, y: base - FULL + 5, class: 'end' }, name);
  });
  const waves = WINDOWS.map((_, i) => svg.add('path', { class: 'c', 'clip-path': `url(#quake-window-${i})` }));
  const knobs = WINDOWS.map(() => [svg.add('circle', { cx: PEAK, r: 14, class: 'c halo' }), svg.add('circle', { cx: PEAK, r: 8, class: 'c grip' })]);
  const at = (m) => LEFT + 10 + (m - 2) * 90, LINE = 298;
  svg.add('line', { x1: at(2), x2: at(5), y1: LINE, y2: LINE, class: 'axis' });
  for (const m of [2, 3, 4, 5]) {
    svg.add('line', { x1: at(m), x2: at(m), y1: LINE - 5, y2: LINE + 5, class: 'axis' });
    svg.add('text', { x: at(m), y: LINE + 22, class: 'middle' }, m);
    if (m < 5) svg.add('text', { x: at(m + 0.5), y: LINE + 22, class: 'middle' }, '× 10');
  }
  const marker = svg.add('circle', { cy: LINE, r: 7, class: 'c dot' });

  const crest = (w) => w.base - FULL * Math.min(1, height(magnitude) / height(w.magnitude));
  stage.drawn(() => {
    WINDOWS.forEach((w, i) => {
      const tall = FULL * height(magnitude) / height(w.magnitude);
      let d = '';
      for (let x = LEFT; x <= RIGHT; x++) d += `${d ? 'L' : 'M'}${x} ${(w.base - limit(tall * shape(x), -99, 99)).toFixed(1)}`;
      svg.set(waves[i], { d });
      for (const c of knobs[i]) svg.set(c, { cy: crest(w) });
    });
    svg.set(marker, { cx: at(magnitude) });
  });
  const long = (mm) => { const digits = mm < 1 ? 2 : mm < 10 ? 1 : 0; return `${is(mm, digits)} mm`; };
  stage.numbers(() => `**Magnitude ${say(magnitude)}** | [c:crest ${long(height(magnitude))}]`);
  const set = (m) => { magnitude = limit(snap(m, 0.1), 2, 5); };
  WINDOWS.forEach((w) => stage.handle({
    at: () => [PEAK, crest(w)], way: 'upright',
    to: (_, y) => {
      const part = (w.base - y) / FULL;
      // A wave that is too high for this window stays as it is when it is pulled further up.
      if (part < 1 || magnitude < w.magnitude) set(w.magnitude + Math.log10(limit(part, 1e-3, 1)));
    },
    axes: [{ label: `Magnitude, in the window of ${w.name}`, min: 2, max: 5, step: 0.1, get: () => magnitude, set }],
  }));
  const go = (m) => () => { set(m); stage.update(); };
  return {
    checks: { step: () => magnitude === 4, two: () => magnitude === 5, twice: () => magnitude === 4.3 },
    solve: { step: go(4), two: go(5), twice: go(4.3) },
  };
});
