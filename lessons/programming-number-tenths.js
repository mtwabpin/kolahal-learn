// Why 0.1 + 0.2 isn't 0.3: lengths on squared paper, where only whole cells count. A cell is pulled smaller, always to a half, and the bars snap to it.
visual('programming-number-tenths', (stage) => {
  const W = 360, H = 268, LEFT = 14, ONE = 900, INK = 'stroke:none;fill:var(--text)'; // ONE: how long 1 is drawn. Only the first part of it is seen
  const SUMS = [[0.1, 0.2, 0.3], [0.125, 0.25, 0.375]], FROM = 3, TO = 8;
  let sum = 0, places = FROM; // places: binary places after the point, so a cell is 1/2^places
  const cell = () => ONE / 2 ** places, cells = (v) => Math.round(v * 2 ** places), list = () => SUMS[sum].map(cells), over = () => { const [a, b, c] = list(); return a + b - c; };
  const exact = () => SUMS[sum].every((v) => Number.isInteger(v * 2 ** places));
  const svg = stage.svg(W, H, 'Squared paper with bars on it for two numbers laid end to end, and under them a bar for their sum');
  const g = svg.group(), text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  const counted = (n) => `${n} ${n === 1 ? 'cell' : 'cells'}`;
  stage.drawn(() => {
    g.clear();
    const w = cell(), [a, b, c] = list(), [x, y, z] = SUMS[sum], X = (v) => LEFT + v * ONE;
    let d = '';
    for (let k = 0; LEFT + k * w < W - 4; k++) d += `M${round(LEFT + k * w, 2)} 62V${H - 30}`;
    g.add('path', { d, class: 'grid', style: `stroke-opacity:${places > 6 ? 0.55 : 1}` });
    // The cell that is pulled.
    g.add('rect', { x: LEFT, y: 24, width: w, height: 28, class: 'e area bold' });
    g.add('circle', { cx: LEFT + w, cy: 38, r: 14, class: 'e halo' });
    g.add('circle', { cx: LEFT + w, cy: 38, r: 8, class: 'e grip' });
    text(LEFT, 14, `One cell is 1/${2 ** places}`, 'strong');
    const e = over();
    const bar = (from, n, top, hue, v) => {
      const mid = LEFT + (from + (hue === 'b' && e && places === FROM ? 0.5 : n / 2)) * w; // beside the edge of the red box
      g.add('rect', { x: LEFT + from * w, y: top, width: n * w, height: 34, rx: 4, class: 'plain', style: 'fill:var(--card)' });
      g.add('rect', { x: LEFT + from * w, y: top, width: n * w, height: 34, rx: 4, class: `${hue} area bold` });
      if (n * w > 80) text(mid, top + 22, `${v}: ${n}`, 'middle', INK); else text(mid, top + 22, v, 'middle', INK);
    };
    /** The true length, as a thin line with an end. */
    const truth = (from, to, top, hue) => g.add('path', { d: `M${X(from) + 1} ${top}H${X(to)}m0 -5v10`, class: `${hue} bold` });
    const back = (px, py, s) => { const e = text(px, py, s), l = e.getComputedTextLength?.() || 200; g.root.insertBefore(svg.add('rect', { x: px - 4, y: py - 13, width: l + 8, height: 18, rx: 4, class: 'plain', style: 'fill:var(--card)' }), e); };
    back(LEFT + 3, 82, `${x} and ${y}, each in whole cells`);
    bar(0, a, 92, 'a', x);
    bar(a, b, 92, 'b', y);
    truth(0, x, 135, 'a');
    truth(x, x + y, 135, 'b');
    back(LEFT + 3, 166, `${z} in whole cells`);
    bar(0, c, 176, 'd', z);
    truth(0, z, 219, 'd');
    if (e) {
      const [p, q] = [c, a + b].sort((m, n) => m - n).map((n) => LEFT + n * w);
      g.add('rect', { x: p, y: 88, width: Math.max(q - p, 2), height: 126, class: 'c area bold', style: 'fill-opacity:.25' });
    } else g.add('path', { d: `M${LEFT + c * w} 88V214`, class: 'd heavy dashed' });
    text(LEFT, H - 8, `${a} + ${b} = ${a + b}, and ${z} has ${counted(c)}`, 'strong', INK);
    text(W - 6, H - 8, e ? 'not the same' : 'the same', `end strong ${e ? 'c' : 'd'}`);
  });
  const set = (v) => { places = limit(Math.round(v), FROM, TO); };
  stage.handle({
    at: () => [LEFT + cell(), 38], way: 'sideways', to: (x) => set(Math.log2(ONE / Math.max(x - LEFT, 1))),
    axes: [{ label: 'Times the cell is halved', min: FROM, max: TO, step: 1, get: () => places, set, say: (v) => `a cell is 1 of ${2 ** v}` }],
  });
  stage.numbers(() => `Thin lines: the true lengths. They ${exact() ? 'end **on** the grid' : 'end **beside** the grid'}`);
  stage.choice({ label: 'Sum', options: ['0.1 + 0.2', '0.125 + 0.25'], get: () => sum, set: (i) => { sum = i; } });
  let was = false; // whether the two were the same with a finer grid, which the second task goes on from
  const go = (s, p) => () => { [sum, places] = [s, p]; stage.update(); };
  return {
    checks: {
      luck: () => { const yes = sum === 0 && !over(); was ||= yes; return yes; },
      again: () => was && sum === 0 && places > 4 && over() !== 0,
      fits: () => sum === 1 && places === FROM,
    },
    solve: { luck: go(0, 4), again: go(0, 5), fits: go(1, 3) },
    film: { fits: async (film) => { await film.press('0.125 + 0.25', 0.6); await film.set(0, 3); await film.wait(0.5); } },
  };
});
