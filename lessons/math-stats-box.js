// Quartiles: three cuts are pulled through a row of dots until each part has the same number of them. The box plot under the dots
// is drawn by the cuts themselves. Two classes, to compare.
visual('math-stats-box', (stage) => {
  const DATA = [[8, 10, 11, 13, 13, 13, 15, 16, 16, 18, 19, 21], [4, 6, 7, 9, 10, 12, 16, 19, 21, 25, 28, 30]], COLORS = ['a', 'b'];
  const LEFT = 18, UNIT = 10.1, LINE = 118, HIGH = 26, LOW = 158, BOXES = [218, 266], END = 32;
  /** Where a cut can be: in the middle between two neighbours that differ. */
  const GAPS = DATA.map((d) => d.slice(1).map((v, i) => [d[i], v]).filter(([a, b]) => a < b).map(([a, b]) => (a + b) / 2));
  let group = 0;
  const cuts = [[1, 4, 7], [0, 3, 9]]; // places in GAPS, for each class
  const at = (g = group) => cuts[g].map((k) => GAPS[g][k]);
  const parts = (g = group) => { const [a, b, c] = at(g), d = DATA[g]; return [d.filter((v) => v < a), d.filter((v) => v > a && v < b), d.filter((v) => v > b && v < c), d.filter((v) => v > c)].map((p) => p.length); };
  const even = (g) => parts(g).every((n) => n === 3), X = (v) => LEFT + v * UNIT;

  const svg = stage.svg(360, 318, 'Twelve dots over a scale, three cuts between them, and two box plots under them');
  const picture = svg.group();
  function draw() {
    picture.clear();
    const c = COLORS[group], cut = at(), d = DATA[group], seen = {};
    // The four parts, light and dark in turn.
    [0, 1, 2, 3].forEach((i) => {
      const from = i ? cut[i - 1] : d[0] - 1, to = i < 3 ? cut[i] : d.at(-1) + 1;
      picture.add('rect', { x: X(from), y: 50, width: X(to) - X(from), height: LINE - 50, class: `${c} area plain`, style: `fill-opacity:${i % 2 ? 0.28 : 0.12}` });
      picture.add('text', { x: (X(from) + X(to)) / 2, y: 68, class: 'strong middle', style: 'stroke:none' }, parts()[i]);
    });
    for (const v of d) { const k = seen[v] = (seen[v] ?? 0) + 1; picture.add('circle', { cx: X(v), cy: LINE + 4 - k * 11, r: 5, class: `${c} dot`, style: 'stroke-width:1' }); }
    picture.add('line', { x1: X(0), x2: X(END), y1: LINE + 3, y2: LINE + 3, class: 'axis' });
    for (let v = 0; v <= END; v += 4) picture.add('text', { x: X(v), y: LINE + 20, class: 'middle' }, v);
    // The box plots: the one of the class that is shown, and the other one as it was left.
    DATA.forEach((list, g) => {
      const [a, m, b] = at(g), y = BOXES[g], color = COLORS[g], dim = g === group ? 1 : 0.55, box = picture.group({ opacity: dim });
      box.add('path', { d: `M${X(list[0])} ${y}H${X(a)}M${X(b)} ${y}H${X(list.at(-1))}M${X(list[0])} ${y - 7}v14M${X(list.at(-1))} ${y - 7}v14`, class: `${color} bold` });
      box.add('rect', { x: X(a), y: y - 14, width: X(b) - X(a), height: 28, class: `${color} area bold` });
      box.add('line', { x1: X(m), x2: X(m), y1: y - 14, y2: y + 14, class: `${color} heavy` });
      box.add('text', { x: 4, y: y + 5, class: `${color} strong` }, 'AB'[g]);
    });
    // Each cut goes from its grip down to the box. The middle one has its grip at the top, away from the other two.
    cut.forEach((v, i) => {
      const y = i === 1 ? HIGH : LOW, x = X(v);
      picture.add('line', { x1: x, x2: x, y1: i === 1 ? HIGH : 50, y2: BOXES[group] - 14, class: 'e bold' });
      picture.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
      picture.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    });
    picture.add('text', { x: X(END), y: 312, class: 'end' }, 'minutes of homework');
  }
  stage.drawn(draw);
  stage.numbers(() => { const [a, m, b] = at(); return `Cuts at ${say(a)}, ${say(m)} and ${say(b)} | parts of ${parts().join(', ')} | box: ${say(b)} − ${say(a)} = ${say(b - a)} wide`; });
  [0, 1, 2].forEach((i) => {
    const count = () => GAPS[group].length;
    const set = (k) => { cuts[group][i] = limit(Math.round(k), i ? cuts[group][i - 1] + 1 : 0, i < 2 ? cuts[group][i + 1] - 1 : count() - 1); };
    stage.handle({
      at: () => [X(at()[i]), i === 1 ? HIGH : LOW], way: 'sideways',
      to: (x) => { const v = (x - LEFT) / UNIT, g = GAPS[group]; set(g.indexOf(g.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)))); },
      axes: [{ label: ['Lower cut', 'Middle cut', 'Upper cut'][i], min: 0, max: 10, step: 1, get: () => cuts[group][i], set, say: () => say(at()[i]) }],
    });
  });
  stage.choice({ label: 'Class', options: ['Class A', 'Class B'], get: () => group, set: (v) => { group = v; } });
  const find = (g, list) => list.map((v) => GAPS[g].indexOf(v));
  return {
    checks: { half: () => { const p = parts(0); return group === 0 && p[0] + p[1] === 6; }, quarters: () => even(0), both: () => even(0) && even(1) },
    solve: {
      half: () => { cuts[0][1] = find(0, [14])[0]; stage.update(); },
      quarters: () => { cuts[0] = find(0, [12, 14, 17]); stage.update(); },
      both: () => { group = 1; cuts[1] = find(1, [8, 14, 23]); stage.update(); },
    },
  };
});
