// A ruler whose marks stand one price apart. Four lists have votes as bars, and each length of the ruler that fits into a bar is a seat. Pull it until ten are given.
visual('math-voting-last-seat', (stage) => {
  const W = 360, H = 236, LEFT = 30, U = 6.2, TOP = 50, ROW = 45, VOTES = [45, 30, 18, 7], NAMES = ['A', 'B', 'C', 'D'], COLOR = ['a', 'b', 'c', 'd'], MIN = 6, MAX = 15, SEATS = 10;
  let price = 12.5, half = false; // votes for one seat, and whether half a length counts as one
  const give = () => VOTES.map((v) => Math.floor(v / price + (half ? 0.5 : 0) + 1e-9)), total = () => give().reduce((a, b) => a + b, 0);
  const put = (p) => { price = limit(round(Math.abs(p - 10) < 0.2 ? 10 : p, 1), MIN, MAX); }, X = (v) => LEFT + v * U;

  const svg = stage.svg(W, H, 'Bars for the votes of four lists, cut into pieces of equal length by a ruler that can be stretched');
  const cuts = svg.group(), bars = svg.group(), ruler = svg.group();
  const halo = svg.add('circle', { r: 15, cy: 22, class: 'e halo' }), grip = svg.add('circle', { r: 9, cy: 22, class: 'e grip' });
  svg.add('text', { x: 352, y: 40, class: 'end' }, 'seats');
  stage.drawn(() => {
    cuts.clear(); bars.clear(); ruler.clear();
    ruler.add('line', { x1: LEFT, x2: X(48.5), y1: 22, y2: 22, class: 'e bold' });
    for (let k = 0; k * price <= 48.5; k++) {
      ruler.add('line', { x1: X(k * price), x2: X(k * price), y1: 15, y2: 29, class: 'e bold' });
      if (k) cuts.add('line', { x1: X(k * price), x2: X(k * price), y1: 30, y2: H - 12, class: 'e dashed', style: 'stroke-opacity:.5' });
    }
    const got = give();
    VOTES.forEach((v, i) => {
      const y = TOP + i * ROW, whole = Math.floor(v / price + 1e-9), rest = v - whole * price;
      bars.add('text', { x: 14, y: y + 20, class: `middle strong ${COLOR[i]}` }, NAMES[i]);
      for (let k = 0; k < whole; k++) bars.add('rect', { x: X(k * price) + 1, y, width: price * U - 2, height: 28, rx: 4, class: `${COLOR[i]} solid plain` });
      if (rest > 0.05) {
        const counts = half && rest * 2 >= price - 1e-9;
        bars.add('rect', { x: X(whole * price) + 1, y, width: Math.max(1, rest * U - 1), height: 28, rx: 3, class: `${COLOR[i]} ${counts ? 'solid plain' : 'area'}` });
        if (counts) bars.add('rect', { x: X(whole * price) + 1, y, width: price * U - 2, height: 28, rx: 4, class: `${COLOR[i]} dashed` });
      }
      bars.add('text', { x: LEFT + 2, y: y + 41 }, `${v} votes`);
      bars.add('text', { x: 346, y: y + 20, class: 'end strong' }, got[i]);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: X(3 * price) });
  });
  stage.numbers(() => { const t = total(); return `one seat costs **${price} votes** | ${t === SEATS ? '**all 10 seats given**' : t < SEATS ? `${t} given, ${SEATS - t} left over` : `${t} seats, ${t - SEATS} too many`}`; });
  stage.handle({ at: () => [X(3 * price), 22], to: (x) => put((x - LEFT) / U / 3), way: 'sideways', axes: [{ label: 'Votes for one seat', min: MIN, max: MAX, step: 0.1, get: () => price, set: put }] });
  stage.choice({ label: 'What counts as a seat', options: ['Whole only', 'Half counts'], get: () => (half ? 1 : 0), set: (i) => { half = i === 1; } });
  const go = (p, h) => { price = p; half = h; stage.update(); };
  return {
    checks: { fair: () => !stage.held && !half && price === 10, whole: () => !stage.held && !half && total() === SEATS, half: () => !stage.held && half && total() === SEATS },
    solve: { fair: () => go(10, false), whole: () => go(8.3, false), half: () => go(11, true) },
  };
});
