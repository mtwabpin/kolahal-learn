// Four creases that meet in one point of a sheet, and the sheet folded at all of them. Each part lies on the one before, turned over, so the
// directions add up with changing signs. Only when they come back to the start is the sheet closed: the rule of Kawasaki and Justin.
visual('things-fold-corner', (stage) => {
  const W = 360, H = 262, CX = 96, CY = 126, R = 80, FX = 268, FY = 186, LEAST = 43, rad = Math.PI / 180, NAMES = ['A', 'B', 'C', 'D'];
  let ways = [20, 130, 196, 300]; // the creases, in degrees against the clock
  const wide = (i) => ((ways[(i + 1) % 4] - ways[i]) % 360 + 360) % 360, corners = () => [0, 1, 2, 3].map(wide);
  const miss = () => { const [a, b, c, d] = corners(); return a - b + c - d; }, flat = () => miss() === 0;
  const on = (x, y, r, a) => [x + r * Math.cos(a * rad), y - r * Math.sin(a * rad)], p2 = (p) => p.map((v) => round(v, 1)).join(' ');
  const pie = (x, y, r, from, to) => `M${x} ${y}L${p2(on(x, y, r, from))}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 0 : 1} ${p2(on(x, y, r, to))}Z`;
  const svg = stage.svg(W, H, 'A round sheet with four creases, and beside it the same sheet folded');
  svg.add('text', { x: CX, y: 14, class: 'middle' }, 'the sheet');
  svg.add('text', { x: FX, y: 14, class: 'middle' }, 'folded');
  const parts = NAMES.map((_, i) => svg.add('path', { class: i % 2 ? 'b area plain' : 'a area plain' }));
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  const lines = NAMES.map(() => svg.add('path', { class: 'bold' })), names = NAMES.map((t, i) => svg.add('text', { class: `${i % 2 ? 'b' : 'a'} middle strong` }, t)), signs = NAMES.map(() => svg.add('text', { class: 'middle strong' }));
  const layers = NAMES.map((_, i) => svg.add('path', { class: i % 2 ? 'b area' : 'a area' })), bow = svg.add('path', { class: 'c bold' }), ends = [0, 1].map(() => svg.add('path', { class: 'c heavy' }));
  const word = svg.add('text', { x: FX, y: 250, class: 'middle strong' });
  const grips = NAMES.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const at = (i) => on(CX, CY, R, ways[i]);
  function draw() {
    const c = corners(), good = flat();
    // The smallest part lies between two others: one of its creases is a mountain and the other a valley, and the remaining two are like the valley.
    const hill = c.indexOf(Math.min(...c));
    let way = 0;
    const turned = [0, ...c.map((v, i) => (way += i % 2 ? -v : v))], tilt = 90 - (Math.min(...turned) + Math.max(...turned)) / 2;
    c.forEach((v, i) => {
      svg.set(parts[i], { d: pie(CX, CY, R, ways[i], ways[i] + v) });
      const [nx, ny] = on(CX, CY, 59, ways[i] + v / 2), [sx, sy] = on(CX, CY, 32, ways[i]), m = good && i === hill;
      svg.set(names[i], { x: nx, y: ny + 5 });
      svg.set(lines[i], { d: `M${CX} ${CY}L${p2(at(i))}`, class: good ? (m ? 'd bold' : 'e bold dashed') : 'f bold' });
      svg.show(signs[i], good);
      svg.set(signs[i], { x: sx, y: sy + 5, class: `${m ? 'd' : 'e'} middle strong` }, m ? 'M' : 'V');
      svg.set(layers[i], { d: pie(FX, FY, 82 - 4 * i, tilt + turned[i], tilt + turned[i + 1]) });
      for (const e of grips[i]) svg.set(e, { cx: at(i)[0], cy: at(i)[1] });
    });
    const [s, e] = [tilt, tilt + turned[4]];
    [s, e].forEach((a, i) => svg.set(ends[i], { d: `M${FX} ${FY}L${p2(on(FX, FY, 84, a))}`, class: `${good ? 'd' : 'c'} heavy` }));
    svg.show(bow, !good);
    svg.set(bow, { d: `M${p2(on(FX, FY, 40, s))}A40 40 0 ${Math.abs(e - s) > 180 ? 1 : 0} ${e > s ? 0 : 1} ${p2(on(FX, FY, 40, e))}` });
    svg.set(word, { class: `${good ? 'd' : 'c'} middle strong` }, good ? 'lies flat' : `${Math.abs(miss())}° apart`);
  }
  function to(i, a) {
    const before = ways[(i + 3) % 4], room = ((ways[(i + 1) % 4] - before) % 360 + 360) % 360;
    let d = ((Math.round(a) - before) % 360 + 360) % 360;
    if (d > (room + 360) / 2) d = 0; // nearer to the crease before
    d = limit(d, LEAST, room - LEAST);
    const old = ways[i];
    ways[i] = (before + d) % 360;
    // Close to the rule it goes there. Moving one crease changes the miss by twice as much.
    const m = miss(), by = i % 2 ? -m / 2 : m / 2, next = d + by;
    if (m && Math.abs(m) <= 4 && old !== (before + next + 720) % 360 && next >= LEAST && next <= room - LEAST) ways[i] = (before + next + 360) % 360;
    // Under a finger all four go to a cross when they are close to it. The arrow keys go degree by degree.
    if (stage.held && corners().every((c) => Math.abs(c - 90) <= 4)) ways = ways.map((_, j) => (ways[i] + 90 * (j - i) + 720) % 360);
  }
  stage.drawn(draw);
  stage.numbers(() => { const [a, b, c, d] = corners(); return `[a:A + C = ${a}° + ${c}° = ${a + c}°] | [b:B + D = ${b}° + ${d}° = ${b + d}°]`; });
  NAMES.forEach((_, i) => stage.handle({ at: () => at(i), to: (x, y) => to(i, Math.atan2(CY - y, x - CX) / rad), axes: [{ label: `Crease ${i + 1} of 4`, min: 0, max: 359, step: 1, get: () => ways[i], set: (v) => to(i, v), say: (v) => `${v} degrees` }] }));
  const set = (list) => () => { ways = [...list]; stage.update(); };
  const still = () => flat() && !stage.held;
  return {
    checks: { flat: still, narrow: () => still() && Math.min(...corners()) <= 45, cross: () => still() && corners().every((c) => c === 90) },
    solve: { flat: set([20, 130, 196, 266]), narrow: set([355, 130, 221, 266]), cross: set([20, 110, 200, 290]) },
  };
});
