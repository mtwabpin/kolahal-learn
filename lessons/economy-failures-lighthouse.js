// A public good: six boats can each give up to 5 coins for a lighthouse. Each coin makes the light reach 1 km farther, and each km is worth a third of a coin
// to every boat, whoever paid. So a coin brings 2 coins to all together, and a third of one to the boat that gave it. Two grips: what you give, and what each other gives.
visual('economy-failures-lighthouse', (stage) => {
  const BOATS = 6, OWN = 5, WORTH = 1 / 3, UNIT = 10.5, BASE = 300, LAMP = [30, 40];
  let mine = 2, others = 3;
  const reach = () => mine + (BOATS - 1) * others, light = () => reach() * WORTH;
  const has = (gives) => OWN - gives + light(), all = () => has(mine) + (BOATS - 1) * has(others);

  const svg = stage.svg(360, 330, 'A lighthouse whose light reaches over six boats, and under each boat what it keeps of its coins and what the light is worth to it');
  const sea = svg.group(), bars = svg.group(), grip = svg.group();
  const X = (i) => (i ? 112 + (i - 1) * 50 : 36);

  function draw() {
    for (const g of [sea, bars, grip]) g.clear();
    const km = reach(), far = LAMP[0] + 14 + km * 10;
    // The light lies on the water as far as it reaches.
    if (km) sea.add('path', { d: `M${LAMP[0] + 6} ${LAMP[1]}L${far} 74V112L${LAMP[0] + 6} ${LAMP[1] + 6}Z`, class: 'b area plain', style: 'fill-opacity:.35' });
    sea.add('path', { d: 'M4 112q11 -7 22 0t22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0 22 0', class: 'f' });
    sea.add('path', { d: `M18 112L23 50h14L42 112Z`, class: 'c area' });
    sea.add('path', { d: 'M20 91h20M21.500 72h17', class: 'c bold' });
    sea.add('path', { d: 'M21 50h18M23 50V33h14v17M21 33l9-10 9 10Z', class: 'c' });
    sea.add('circle', { cx: LAMP[0], cy: LAMP[1] + 1, r: 4.5, class: km ? 'b solid' : 'f' });
    for (let i = 0; i < BOATS; i++) {
      const x = i ? 112 + (i - 1) * 50 : 68, mark = i ? 'f' : 'a';
      sea.add('path', { d: `M${x - 15} 103h30l-6 11h-18Z`, class: `${mark} solid` });
      sea.add('path', { d: `M${x} 102V82l11 15h-11`, class: mark });
    }
    sea.add('text', { x: km > 22 ? far : far + 6, y: 68, class: `b strong ${km > 22 ? 'end' : ''}` }, km ? `${km} km` : 'dark');
    for (let i = 0; i < BOATS; i++) {
      const gives = i ? others : mine, x = X(i) - 17, top = BASE - (OWN - gives) * UNIT, h = light() * UNIT;
      bars.add('rect', { x, y: top - h, width: 34, height: h, rx: 2, class: 'b area', style: 'fill-opacity:.5' });
      for (let k = 0; k < OWN; k++) bars.add('rect', { x, y: BASE - (k + 1) * UNIT + 1, width: 34, height: UNIT - 2, rx: 3, class: `${i ? 'f' : 'a'} ${k < OWN - gives ? 'solid' : ''}`, style: k < OWN - gives ? 'fill-opacity:.75' : 'stroke-opacity:0' });
      bars.add('text', { x: X(i), y: top - Math.max(h, i === 0 || i === 3 ? 12 : 0) - 7, class: `strong middle ${i ? 'f' : 'a'}` }, say(has(gives), 1));
      bars.add('text', { x: X(i), y: 326, class: `middle ${i ? '' : 'a'}` }, i ? (i === 3 ? 'the others' : '') : 'you');
    }
    bars.add('line', { x1: 12, x2: 348, y1: BASE, y2: BASE, class: 'axis' });
    for (const [x, gives] of [[X(0), mine], [X(3), others]]) {
      const y = BASE - (OWN - gives) * UNIT;
      grip.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
      grip.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `You give ${mine}, each other gives ${others} | All six have ${say(all(), 1)}`);
  const drag = (x, label, get, put) => {
    const set = (v) => put(limit(Math.round(v), 0, OWN));
    stage.handle({
      at: () => [x, BASE - (OWN - get()) * UNIT], way: 'upright', to: (_, y) => set(OWN - (BASE - y) / UNIT),
      axes: [{ label, min: 0, max: OWN, step: 1, get, set }],
    });
  };
  drag(X(0), 'Coins that you give', () => mine, (v) => { mine = v; });
  drag(X(3), 'Coins that each of the others gives', () => others, (v) => { others = v; });
  const go = (a, b) => () => { [mine, others] = [a, b]; stage.update(); };
  return {
    checks: { own: () => mine === 0 && others === 3, dark: () => mine === 0 && others === 0, all: () => mine === OWN && others === OWN },
    solve: { own: go(0, 3), dark: go(0, 0), all: go(OWN, OWN) },
  };
});
