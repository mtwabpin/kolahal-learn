// Two bags of beans. Beside the first a small number is named, beside the second a large one, and a finger sets how many beans it sees. Then the beans are counted: both bags have the same number.
visual('people-misjudge-beans', (stage) => {
  const COUNT = 130, NAMED = [30, 400], MOST = 500, L = 24, R = 336, LINE = 226, X = (v) => L + v / MOST * (R - L);
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  /** Beans by chance, none on another. */
  const spill = (seed) => {
    const random = draws(seed), list = [];
    while (list.length < COUNT) { const p = [18 + random() * 324, 16 + random() * 138, random() * 180]; if (list.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 11.5)) list.push(p); }
    return list;
  };
  const bags = [spill(5), spill(23)];
  let bag = 0, guess = [...NAMED], counted = false; // which bag is shown, what was guessed for each, and whether the beans lie in tens
  const svg = stage.svg(360, 268, 'Many beans on a table, and under them a scale from 0 to 500');
  svg.add('rect', { x: 6, y: 4, width: 348, height: 162, rx: 14, class: 'f area plain', style: 'fill-opacity:.12' });
  const tens = svg.add('path', { d: Array.from({ length: 13 }, (_, k) => `M${18.5 + k * 25.3} 40h21v90h-21Z`).join(''), class: 'b area plain', style: 'fill-opacity:.16' });
  const beans = Array.from({ length: COUNT }, () => svg.add('ellipse', { rx: 4.8, ry: 3.6, class: 'b solid plain' }));
  svg.add('line', { x1: L, x2: R, y1: LINE, y2: LINE, class: 'axis' });
  for (let v = 0; v <= MOST; v += 100) { svg.add('line', { x1: X(v), x2: X(v), y1: LINE - 4, y2: LINE + 4, class: 'axis' }); svg.add('text', { x: X(v), y: LINE + 32, class: 'middle' }, v); }
  const flag = svg.add('path', { class: 'c bold' }), named = svg.add('text', { y: 190, class: 'c strong' });
  const truth = svg.add('path', { d: `M${X(COUNT)} ${LINE - 24}V${LINE + 10}`, class: 'd heavy' }), other = svg.add('circle', { cy: LINE, r: 7, class: 'f dot' });
  const halo = svg.add('circle', { cy: LINE, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: LINE, r: 8, class: 'a grip' });
  const moved = (i) => guess[i] !== NAMED[i];
  stage.drawn(() => {
    beans.forEach((b, i) => {
      // Counted: 13 blocks of ten, each two wide and five high.
      const k = Math.floor(i / 10), p = counted ? [24 + k * 25.3 + (i % 2) * 10, 51 + Math.floor((i % 10) / 2) * 17, 0] : bags[bag][i];
      svg.set(b, { transform: `translate(${round(p[0], 1)} ${round(p[1], 1)}) rotate(${round(p[2], 0)})` });
    });
    svg.show(tens, counted);
    const x = X(NAMED[bag]);
    svg.set(flag, { d: `M${x} ${LINE - 6}V${LINE - 26}` });
    svg.set(named, { x: bag ? 350 : x - 12, class: `c strong ${bag ? 'end' : ''}` }, `more or less than ${NAMED[bag]}?`);
    svg.show(truth, counted);
    svg.show(other, counted && moved(1 - bag));
    svg.set(other, { cx: X(guess[1 - bag]) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(guess[bag]) });
  });
  const set = (v) => { guess[bag] = limit(snap(v, 5), 0, MOST); };
  stage.numbers(() => [`Bag A: [a:${moved(0) ? guess[0] : '?'}]`, `Bag B: [a:${moved(1) ? guess[1] : '?'}]`, ...(counted ? [`counted: [d:${COUNT}] each`] : [])].join(' | '));
  stage.handle({ at: () => [X(guess[bag]), LINE], way: 'sideways', to: (x) => set((x - L) / (R - L) * MOST), axes: [{ label: 'How many beans you see', min: 0, max: MOST, step: 5, get: () => guess[bag], set }] });
  stage.choice({ label: 'Which bag', options: ['Bag A', 'Bag B'], get: () => bag, set: (v) => { bag = v; } });
  stage.buttons([[() => (counted ? 'Spill them again' : 'Count them in tens'), () => { counted = !counted; }]]);
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { low: () => !stage.held && bag === 0 && Math.abs(guess[0] - NAMED[0]) >= 10 && !counted, high: () => !stage.held && bag === 1 && Math.abs(guess[1] - NAMED[1]) >= 10 && !counted, count: () => !stage.held && counted && moved(0) && moved(1) },
    solve: { low: go(() => { bag = 0; counted = false; guess[0] = 95; }), high: go(() => { bag = 1; counted = false; guess[1] = 200; }), count: go(() => { counted = true; }) },
  };
});
