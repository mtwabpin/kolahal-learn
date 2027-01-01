// What a slope compares: two groups of students. Two strips pick those who study so many hours, and their mean points make the
// step between them. 15 invented students for each hour, drawn with a fixed start, scatter around 25 + 2.5 points for each hour.
visual('statistics-regression-slope-groups', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(5), MOST = 19, EACH = 15;
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  /** A list moved so that its mean is 0. */
  const even = (list) => { const m = list.reduce((s, v) => s + v, 0) / list.length; return list.map((v) => v - m); };
  const people = [];
  for (let hour = 1; hour <= MOST; hour++) {
    const aside = even(Array.from({ length: EACH }, () => random() * 0.8)), luck = even(Array.from({ length: EACH }, () => limit(normal(), -2.1, 2.1) * 9));
    aside.forEach((v, i) => people.push({ hour, x: hour + v, y: 25 + 2.5 * (hour + v) + luck[i] }));
  }
  const mean = (hour) => people.reduce((s, p) => s + (p.hour === hour ? p.y : 0), 0) / EACH;
  /** The line of best fit through all of them: [its height at 0, its slope]. */
  const fit = (() => {
    const n = people.length, mx = people.reduce((s, p) => s + p.x, 0) / n, my = people.reduce((s, p) => s + p.y, 0) / n;
    const slope = people.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / people.reduce((s, p) => s + (p.x - mx) ** 2, 0);
    return [my - slope * mx, slope];
  })();
  let low = 7, high = 9;

  const svg = stage.svg(360, 318, 'A cloud of points, hours of study and points in the exam, with the line of best fit and two upright strips');
  const plot = stage.plot({ svg, x: [0, 20], y: [0, 100], box: [34, 24, 350, 274], xStep: 5, yStep: 20 });
  svg.add('text', { x: 350, y: 311, class: 'end' }, 'hours of study a week');
  svg.add('text', { x: 4, y: 12 }, 'points in the exam');
  const strips = ['a', 'b'].map((c) => plot.inside.add('rect', { y: plot.top, height: plot.bottom - plot.top, width: plot.X(1) - plot.X(0), rx: 6, class: `${c} area plain` }));
  const dot = (list) => list.map((p) => `M${round(plot.X(p.x), 1)} ${round(plot.Y(p.y), 1)}h0`).join('');
  const rest = plot.inside.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.45' });
  const chosen = ['a', 'b'].map((c) => plot.inside.add('path', { class: c, style: 'stroke-width:6.5' }));
  plot.inside.add('line', { x1: plot.X(0), y1: plot.Y(fit[0]), x2: plot.X(20), y2: plot.Y(fit[0] + 20 * fit[1]), class: 'd bold' });
  const run = svg.add('path', { class: 'dashed bold', style: '--c:var(--text)' }), rise = svg.arrow('c heavy');
  const marks = ['a', 'b'].map((c) => svg.add('circle', { r: 6, class: `${c} dot` }));
  const up = svg.add('text', { class: 'c strong' }), along = svg.add('text', { class: 'middle strong' });
  const grips = ['a', 'b'].flatMap((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const TOP = plot.top + 12, FLOOR = plot.bottom - 12;

  function draw() {
    const [ya, yb] = [mean(low), mean(high)], [xa, xb] = [plot.X(low), plot.X(high)];
    [low, high].forEach((hour, i) => {
      svg.set(strips[i], { x: plot.X(hour - 0.5) });
      svg.set(chosen[i], { d: dot(people.filter((p) => p.hour === hour)) });
      svg.set(marks[i], { cx: plot.X(hour), cy: plot.Y(i ? yb : ya) });
      for (const g of [grips[2 * i], grips[2 * i + 1]]) svg.set(g, { cx: plot.X(hour), cy: i ? FLOOR : TOP });
    });
    svg.set(rest, { d: dot(people.filter((p) => p.hour !== low && p.hour !== high)) });
    svg.set(run, { d: `M${xa} ${plot.Y(ya)}H${xb}` });
    rise.to(xb, plot.Y(ya), xb, plot.Y(yb), 9);
    const room = xb < 300;
    svg.set(up, { x: room ? xb + 12 : xb - 12, y: plot.Y((ya + yb) / 2) + (room ? 12 : -4), class: `c strong${room ? '' : ' end'}` }, `+${say(yb - ya, 1)}`);
    svg.show(along, high - low > 2);
    svg.set(along, { x: (xa + xb) / 2, y: plot.Y(ya) + 18 }, `${high - low} h`);
  }
  stage.drawn(draw);
  stage.numbers(() => `mean of [a:A ${is(mean(low), 1)}] | mean of [b:B ${is(mean(high), 1)}] | [c:+${say(mean(high) - mean(low), 1)}] for ${high - low} h`);
  const setLow = (v) => { low = limit(Math.round(v), 1, high - 1); }, setHigh = (v) => { high = limit(Math.round(v), low + 1, MOST); };
  const hours = (v) => `${v} hours`;
  stage.handle({ at: () => [plot.X(low), TOP], way: 'sideways', to: (x) => setLow(plot.xAt(x)), axes: [{ label: 'Hours of group A', min: 1, max: MOST - 1, step: 1, get: () => low, set: setLow, say: hours }] });
  stage.handle({ at: () => [plot.X(high), FLOOR], way: 'sideways', to: (x) => setHigh(plot.xAt(x)), axes: [{ label: 'Hours of group B', min: 2, max: MOST, step: 1, get: () => high, set: setHigh, say: hours }] });
  const go = (a, b) => () => { [low, high] = [a, b]; stage.update(); };
  return {
    checks: { four: () => high - low === 4, one: () => high - low === 1, other: () => high - low === 4 && low >= 12 },
    solve: { four: go(7, 11), one: go(7, 8), other: go(14, 18) },
  };
});
