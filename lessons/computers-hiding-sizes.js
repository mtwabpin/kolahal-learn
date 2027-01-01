// Six pages of a site and one locked visit. Encryption hides what is in it and not how long it is. A finger pulls the first line of a ladder up: every page is filled up to the next rung, and more and more pages look alike.
visual('computers-hiding-sizes', (stage) => {
  const PAGES = [['Recipes', 18], ['Buses', 25], ['Sports', 41], ['Illness', 47], ['News', 66], ['Jobs', 73]], MOST = 80;
  let step = 1, visit = 3, finger = null;
  const sent = (v) => Math.ceil(v / step) * step, like = () => PAGES.filter(([, v]) => sent(v) === sent(PAGES[visit][1])).length;
  const all = PAGES.reduce((a, [, v]) => a + v, 0), more = () => (PAGES.reduce((a, [, v]) => a + sent(v), 0) / all - 1) * 100;
  const BASE = 252, U = 1.5, WIDE = 36, X = (i) => 34 + i * 49, LAST = 328, Y = (v) => BASE - v * U;
  const svg = stage.svg(360, 320, 'Six pages as bars as tall as they are long, the length seen on the line, and a ladder of lines to which each bar is filled up');
  const rungs = svg.group(), bars = svg.group(), over = svg.group();
  stage.drawn(() => {
    for (const g of [rungs, bars, over]) g.clear();
    if (!stage.held) finger = null;
    const seen = sent(PAGES[visit][1]), many = like();
    if (step >= 5) for (let v = step; v <= 150; v += step) rungs.add('line', { x1: 8, x2: LAST, y1: Y(v), y2: Y(v), class: 'e', style: 'stroke-opacity:.45' });
    PAGES.forEach(([name, v], i) => {
      const x = X(i) - WIDE / 2, fits = sent(v) === seen, c = fits ? (many === 1 ? 'c' : 'd') : 'f';
      bars.add('rect', { x, y: Y(sent(v)), width: WIDE, height: (sent(v) - v) * U, class: `${c} area plain`, style: 'fill-opacity:.25' });
      bars.add('rect', { x, y: Y(v), width: WIDE, height: v * U, class: `${c} solid plain`, style: fits ? 'fill-opacity:.85' : 'fill-opacity:.45' });
      bars.add('path', { d: `M${x} ${BASE}V${Y(sent(v))}h${WIDE}V${BASE}`, class: `${c} ${fits ? 'bold' : ''}` });
      over.add('text', { x: X(i), y: BASE + 17, class: 'middle', style: fits ? 'fill:var(--text);font-weight:600' : null }, name);
    });
    // What is seen on the line: only a height, across all pages.
    over.add('line', { x1: 8, x2: LAST, y1: Y(seen), y2: Y(seen), class: 'b bold dashed' });
    over.add('text', { x: 8, y: Math.min(Y(seen) - 7, 400), class: 'b strong' }, `on the line: ${seen} kB`);
    over.add('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
    const x = finger ?? X(visit), y = BASE + 42;
    over.add('circle', { cx: x, cy: y, r: 14, class: 'a halo' });
    over.add('circle', { cx: x, cy: y, r: 8, class: 'a grip' });
    over.add('text', { x: x + (visit > 3 ? -22 : 22), y: y + 5, class: `a ${visit > 3 ? 'end' : ''}`, style: 'font-weight:600' }, 'page you open');
    over.add('line', { x1: LAST, x2: 344, y1: Y(step), y2: Y(step), class: 'e bold' });
    over.add('circle', { cx: 344, cy: Y(step), r: 14, class: 'e halo' });
    over.add('circle', { cx: 344, cy: Y(step), r: 8, class: 'e grip' });
  });
  stage.numbers(() => { const n = like(), m = Math.round(more()); return `${n === 1 ? '[c:1 page] fits' : `[d:${n} pages] fit`} | filled up to: [e:${step === 1 ? 'not at all' : `${step} kB`}] | sent in all: +${m}%`; });
  stage.handle({ at: () => [finger ?? X(visit), BASE + 42], way: 'sideways', to: (x) => { finger = limit(x, 20, 300); visit = limit(Math.round((finger - 34) / 49), 0, 5); },
    axes: [{ label: 'The page you open', min: 0, max: 5, step: 1, get: () => visit, set: (v) => { finger = null; visit = Math.round(v); }, say: (v) => PAGES[v][0] }] });
  stage.handle({ at: () => [344, Y(step)], way: 'upright', to: (x, y) => { step = limit(Math.round((BASE - y) / U), 1, MOST); },
    axes: [{ label: 'Filled up to multiples of, in kB', min: 1, max: MOST, step: 1, get: () => step, set: (v) => { step = Math.round(v); } }] });
  const free = () => !stage.held, go = (s, v) => () => { finger = null; if (s) step = s; if (v !== undefined) visit = v; stage.update(); };
  return {
    checks: { jobs: () => free() && visit === 5 && like() === 1, three: () => free() && like() >= 3 && step < 73, all: () => free() && like() === 6 },
    solve: { jobs: go(1, 5), three: () => go(50, visit > 3 ? 3 : visit)(), all: go(73) },
  };
});
