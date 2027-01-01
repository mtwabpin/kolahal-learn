// Growth as rain on eleven people: 33 coins fall, wherever the finger puts the cloud. The mean rises by 3 in every case, the median only if something falls on the middle.
visual('economy-inequality-rain', (stage) => {
  const HAS = [6, 9, 12, 14, 16, 18, 21, 25, 31, 42, 70], RAIN = 33, N = HAS.length, MID = 5, BASE = 284, U = 2.15, LEFT = 20, W = 29.5, EVEN = 6;
  let cloud = 8, wide = 1; // over whom the cloud is, and to how many people on each side it reaches: EVEN means on all alike
  const weight = (i) => (wide === EVEN ? 1 : Math.max(0, 1 - Math.abs(i - cloud) / (wide + 1)));
  const gets = () => { const w = HAS.map((_, i) => weight(i)), all = w.reduce((a, b) => a + b); return w.map((v) => RAIN * v / all); };
  const now = () => { const g = gets(); return HAS.map((v, i) => v + g[i]); };
  const median = (list) => [...list].sort((a, b) => a - b)[MID], mean = (list) => list.reduce((a, b) => a + b) / N;
  const X = (i) => LEFT + (i + 0.5) * W, Y = (v) => BASE - v * U;

  const svg = stage.svg(360, 320, 'Eleven people side by side, as tall as their income, and a cloud from which coins fall on some of them');
  const back = svg.group(), front = svg.group(), grip = svg.group();
  svg.add('line', { x1: LEFT - 8, x2: LEFT + N * W + 8, y1: BASE, y2: BASE, class: 'axis' });
  svg.add('text', { x: LEFT, y: BASE + 20 }, 'the poorest');
  svg.add('text', { x: LEFT + N * W, y: BASE + 20, class: 'end' }, 'the richest');

  function draw() {
    for (const g of [back, front, grip]) g.clear();
    const g = gets(), list = now(), med = median(list), avg = mean(list), at = list.findIndex((v) => v === med);
    const x = X(wide === EVEN ? MID : cloud), half = wide === EVEN ? N * W / 2 - 4 : 26 + wide * 8, cy = 30, l = Math.max(x - half, 2), r = Math.min(x + half, 358);
    g.forEach((v, i) => {
      if (v < 0.05) return;
      for (let k = 0; k < Math.min(Math.ceil(v / 3), 4); k++) back.add('line', { x1: X(i) - 7 + k * 5, x2: X(i) - 9 + k * 5, y1: 58 + (k % 2) * 7, y2: 66 + (k % 2) * 7, class: 'd bold' });
    });
    HAS.forEach((v, i) => {
      back.add('rect', { x: X(i) - 11, y: Y(v), width: 22, height: v * U, rx: 2, class: `${i === at ? 'a' : 'f'} area plain`, style: `fill-opacity:${i === at ? 0.85 : 0.5}` });
      if (g[i] > 0.05) back.add('rect', { x: X(i) - 11, y: Y(list[i]), width: 22, height: g[i] * U, class: 'd area plain', style: 'fill-opacity:.8' });
    });
    front.add('line', { x1: LEFT - 8, x2: LEFT + N * W + 8, y1: Y(avg), y2: Y(avg), class: 'b dashed bold' });
    front.add('path', { d: `M${X(at) - 12} ${Y(med)}h24`, class: 'a heavy' });
    front.add('path', { d: `M${X(at) - 5} ${BASE + 12}l5-8l5 8z`, class: 'a solid' });
    front.add('path', { d: `M${l + 10} ${cy + 16}a11 11 0 0 1-2-21a15 15 0 0 1 20-10H${r - 26}a15 15 0 0 1 18 11a10.500 10.500 0 0 1-2 20Z`, class: 'd area', style: 'fill-opacity:.35' });
    if (wide === EVEN) return;
    grip.add('circle', { cx: x, cy, r: 14, class: 'd halo' });
    grip.add('circle', { cx: x, cy, r: 8, class: 'd grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => { const l = now(); return `[b:mean 24 → ${say(mean(l), 1)}] | [a:median 18 → ${say(median(l), 1)}]`; });
  const setCloud = (v) => { cloud = limit(Math.round(v), 0, N - 1); };
  const handle = stage.handle({ at: () => [X(cloud), 30], way: 'sideways', to: (x) => setCloud((x - LEFT) / W - 0.5), axes: [{ label: 'Over whom the cloud is', min: 0, max: N - 1, step: 1, get: () => cloud, set: setCloud, say: (v) => `person ${v + 1} of 11` }] });
  stage.slider({ label: 'How wide it rains', color: 'd', min: 1, max: EVEN, step: 1, get: () => wide, set: (v) => { wide = v; }, say: (v) => (v === EVEN ? 'on all alike' : `${v * 2 + 1} people`) });
  stage.again.push(() => handle.show(wide !== EVEN));
  const go = (c, w) => () => { [cloud, wide] = [c, w]; stage.update(); }, free = () => !stage.held, med = () => median(now());
  return {
    checks: { top: () => free() && wide !== EVEN && cloud === N - 1 && med() < 18.01, middle: () => free() && med() >= 22, all: () => wide === EVEN },
    solve: { top: go(10, 1), middle: go(5, 1), all: go(5, EVEN) },
  };
});
