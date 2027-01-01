// A line by eye: a straight rod on a nail at the mean point of eight bicycle tours. A finger turns it, and a second one reads off what it says for a distance.
// However it is turned, the distances above and below it stay equal in sum, as they do for each line through the mean point.
visual('math-connection-line', (stage) => {
  const TOURS = [[6, 20], [10, 40], [14, 41], [18, 66], [22, 64], [27, 90], [32, 97], [39, 126]], MX = 21, MY = 68, END = 40;
  const BEST = TOURS.reduce((s, [x, y]) => s + (x - MX) * (y - MY), 0) / TOURS.reduce((s, [x]) => s + (x - MX) ** 2, 0);
  let slope = 1, km = 12;
  const at = (x) => MY + slope * (x - MX), off = (sign) => TOURS.reduce((s, [x, y]) => s + Math.max(0, sign * (y - at(x))), 0);
  const svg = stage.svg(360, 326, 'Eight bicycle tours as points, distance and time, with a line that turns around their mean point');
  const plot = stage.plot({ svg, x: [0, 42], y: [0, 160], box: [34, 24, 352, 258], xStep: 10, yStep: 40, numbers: false });
  for (const x of [10, 20, 30, 40]) svg.add('text', { x: plot.X(x), y: 274, class: 'middle' }, x);
  for (const y of [0, 40, 80, 120, 160]) svg.add('text', { x: 28, y: plot.Y(y) + 4, class: 'end' }, y);
  svg.add('text', { x: 4, y: 12 }, 'minutes');
  svg.add('text', { x: 352, y: 320, class: 'end' }, 'km');
  const RAIL = 298, gaps = plot.inside.add('path', { class: 'c bold' }), rod = plot.inside.add('line', { class: 'd heavy' });
  const read = svg.add('path', { class: 'b bold dashed' });
  for (const [x, y] of TOURS) svg.add('circle', { cx: plot.X(x), cy: plot.Y(y), r: 6, class: 'a dot' });
  svg.add('path', { d: `M${plot.X(MX) - 6} ${plot.Y(MY)}h12M${plot.X(MX)} ${plot.Y(MY) - 6}v12`, class: 'heavy', style: '--c:var(--text)' });
  const turn = [14, 8].map((r, i) => svg.add('circle', { r, class: i ? 'd grip' : 'd halo' })), slide = [14, 8].map((r, i) => svg.add('circle', { r, cy: RAIL, class: i ? 'b grip' : 'b halo' }));
  function draw() {
    svg.set(gaps, { d: TOURS.map(([x, y]) => `M${round(plot.X(x), 1)} ${round(plot.Y(y), 1)}V${round(plot.Y(at(x)), 1)}`).join('') });
    svg.set(rod, { x1: plot.X(0), y1: plot.Y(at(0)), x2: plot.X(42), y2: plot.Y(at(42)) });
    svg.set(read, { d: `M${plot.X(km)} ${RAIL - 14}V280M${plot.X(km)} 258V${plot.Y(at(km))}H34` });
    for (const g of turn) svg.set(g, { cx: plot.X(END), cy: plot.Y(at(END)) });
    for (const g of slide) svg.set(g, { cx: plot.X(km) });
  }
  stage.drawn(draw);
  stage.numbers(() => `gaps: [c:${say(off(1), 0)} above], [c:${say(off(-1), 0)} below] | [b:${km} km: ≈ ${say(at(km), 0)} min]`);
  const setSlope = (v) => { slope = limit(snap(v, 0.1), -1, 4.5); }, setKm = (v) => { km = limit(Math.round(v), 5, 40); };
  stage.handle({ at: () => [plot.X(END), plot.Y(at(END))], way: 'upright', to: (_x, y) => setSlope((plot.yAt(y) - MY) / (END - MX)), axes: [{ label: 'Steepness of the line', min: -1, max: 4.5, step: 0.1, get: () => slope, set: setSlope, say: (v) => `${say(v)} minutes for each km` }] });
  stage.handle({ at: () => [plot.X(km), RAIL], way: 'sideways', to: (x) => setKm(plot.xAt(x)), axes: [{ label: 'Distance to read off', min: 5, max: 40, step: 1, get: () => km, set: setKm, say: (v) => `${v} km` }] });
  const good = () => Math.abs(slope - BEST) <= 0.25;
  const go = (k) => () => { slope = 3.1; if (k) km = k; stage.update(); };
  return {
    checks: { lies: () => !stage.held && good(), thirty: () => !stage.held && good() && km === 30, hour: () => !stage.held && good() && Math.abs(at(km) - 80) <= 2 },
    solve: { lies: go(), thirty: go(30), hour: go(25) },
  };
});
