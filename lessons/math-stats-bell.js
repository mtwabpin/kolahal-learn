// The normal curve. First its areas: two edges are pulled along it, and the part of all people between them is counted. Then where
// it comes from: the sum of many small things, each of them far from normal, worked out exactly and laid over the curve.
visual('math-stats-bell', (stage) => {
  const MEAN = 165, SD = 6, END = 4, X0 = 180, UNIT = 42, FLOOR = 214, GRIPS = [96, 38]; // UNIT: how wide 1 standard deviation is
  const PART = [[0, 0.5], [1, 0.3], [4, 0.2]]; // what one small part adds, and how likely
  let view = 0, edges = [0, 1], parts = 1;
  const bell = (z) => Math.exp(-z * z / 2) / Math.sqrt(TAU);
  /** The part of the area between two edges, by Simpson's rule. The ends of the axis stand for no edge at all. */
  function area([a, b]) {
    const from = a <= -END ? -8 : a, to = b >= END ? 8 : b, n = 200, h = (to - from) / n;
    let s = bell(from) + bell(to);
    for (let k = 1; k < n; k++) s += bell(from + k * h) * (k % 2 ? 4 : 2);
    return s * h / 3;
  }
  /** How likely each sum of n parts is: a list from 0 up. */
  function sums(n) {
    let list = [1];
    for (let k = 0; k < n; k++) { const next = Array(list.length + 4).fill(0); list.forEach((p, i) => { for (const [v, q] of PART) next[i + v] += p * q; }); list = next; }
    return list;
  }
  const partMean = PART.reduce((s, [v, p]) => s + v * p, 0), partSd = Math.sqrt(PART.reduce((s, [v, p]) => s + (v - partMean) ** 2 * p, 0));
  const X = (z) => X0 + z * UNIT;

  const svg = stage.svg(360, 264, 'The bell curve of the heights of many women, with the area between two edges');
  const picture = svg.group();
  const line = (tall, from = -END, to = END) => Array.from({ length: 121 }, (_, k) => { const z = from + (to - from) * k / 120; return `${k ? 'L' : 'M'}${round(X(z))} ${round(FLOOR - bell(z) * tall)}`; }).join('');
  function axis(words) {
    picture.add('line', { x1: X(-END), x2: X(END), y1: FLOOR, y2: FLOOR, class: 'axis' });
    for (let z = -3; z <= 3; z++) {
      picture.add('line', { x1: X(z), x2: X(z), y1: FLOOR, y2: FLOOR + 5, class: 'axis' });
      picture.add('text', { x: X(z), y: FLOOR + 22, class: 'middle' }, words(z));
    }
  }
  function drawArea() {
    const tall = 430, [a, b] = edges;
    picture.add('path', { d: `${line(tall, a, b)}L${X(b)} ${FLOOR}L${X(a)} ${FLOOR}Z`, class: 'a area plain', style: 'fill-opacity:.5' });
    picture.add('path', { d: line(tall), class: 'a bold' });
    axis((z) => MEAN + z * SD);
    for (let z = -3; z <= 3; z++) picture.add('text', { x: X(z), y: FLOOR + 42, class: 'b strong middle' }, z > 0 ? `+${z}` : say(z));
    picture.add('text', { x: 356, y: FLOOR + 22, class: 'end' }, 'cm');
    picture.add('text', { x: 354, y: FLOOR + 42, class: 'b strong end' }, 'z');
    edges.forEach((z, i) => {
      picture.add('line', { x1: X(z), x2: X(z), y1: GRIPS[i], y2: FLOOR, class: 'e bold' });
      picture.add('circle', { cx: X(z), cy: GRIPS[i], r: 14, class: 'e halo' });
      picture.add('circle', { cx: X(z), cy: GRIPS[i], r: 8, class: 'e grip' });
    });
  }
  function drawSums() {
    const list = sums(parts), sd = partSd * Math.sqrt(parts), mean = partMean * parts, tall = parts < 3 ? 240 : 400, wide = UNIT / sd;
    list.forEach((p, i) => {
      const z = (i - mean) / sd, h = p * sd * tall;
      if (Math.abs(z) > END || h < 0.2) return;
      picture.add('rect', { x: X(z) - wide / 2, y: FLOOR - h, width: wide, height: h, class: 'd area', style: `fill-opacity:.4${wide < 5 ? ';stroke-width:.7' : ''}` });
      if (parts === 1) picture.add('text', { x: X(z), y: FLOOR - h - 8, class: 'd strong middle' }, i);
    });
    picture.add('path', { d: line(tall), class: 'a bold dashed' });
    axis((z) => Math.round((mean + z * sd) * 10) / 10 < 0 ? '' : say(mean + z * sd, 1));
    picture.add('text', { x: X0, y: FLOOR + 42, class: 'middle' }, 'sum of all parts');
  }
  const draw = () => { picture.clear(); (view ? drawSums : drawArea)(); };
  stage.drawn(draw);
  const z = (v) => (Math.abs(v) >= END ? 'no edge' : `${say(MEAN + v * SD, 1)} cm`), percent = () => area(edges) * 100;
  stage.numbers(() => (view ? `${parts} ${parts === 1 ? 'part' : 'parts'}, each adds 0, 1 or 4 by chance`
    : `from ${z(edges[0])} to ${z(edges[1])} | [b:z] from ${say(edges[0], 1)} to ${say(edges[1], 1)} | [a:≈ ${say(percent(), 1)}%] of all`));
  const handles = [0, 1].map((i) => {
    const set = (v) => { edges[i] = limit(snap(v, 0.1), i ? edges[0] : -END, i ? END : edges[1]); };
    return stage.handle({ at: () => [X(edges[i]), GRIPS[i]], way: 'sideways', to: (x) => set((x - X0) / UNIT), axes: [{ label: i ? 'Upper edge, z' : 'Lower edge, z', min: -END, max: END, step: 0.1, get: () => edges[i], set, say: (v) => say(v, 1) }] });
  });
  const slider = stage.slider({ label: 'Parts added up', color: 'd', min: 1, max: 40, get: () => parts, set: (v) => { parts = v; } });
  const see = (v) => { view = v; handles.forEach((h) => h.show(v === 0)); slider.show(v === 1); };
  see(0);
  stage.choice({ label: 'Picture', options: ['Its areas', 'Where it comes from'], get: () => view, set: see });
  const near = (a, b) => Math.abs(edges[0] - a) < 0.01 && Math.abs(edges[1] - b) < 0.01;
  const go = (...list) => () => { see(0); edges = list; stage.update(); };
  return {
    checks: { one: () => view === 0 && near(-1, 1), most: () => view === 0 && near(-2, 2), tall: () => view === 0 && near(2, END), sum: () => view === 1 && parts >= 30 },
    solve: { one: go(-1, 1), most: go(-2, 2), tall: go(2, 4), sum: () => { see(1); parts = 40; stage.update(); } },
  };
});
